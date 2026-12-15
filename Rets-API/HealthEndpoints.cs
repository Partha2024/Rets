using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Rets_API.Data;
using StackExchange.Redis;

namespace Rets_API
{
  public static class HealthEndpoints
  {
    private static readonly SemaphoreSlim Gate = new(1, 1);
    private static readonly TimeSpan CacheFor = TimeSpan.FromSeconds(30);
    private static readonly TimeSpan CheckTimeout = TimeSpan.FromSeconds(30);

    // Only healthy results are cached, so a failure is retried on the next call.
    private static volatile ReadyResult? _lastHealthy;

    private sealed record ReadyResult(
      bool Healthy, string Db, string Redis, long ElapsedMs, DateTime CheckedAtUtc);

    public static WebApplication MapHealthEndpoints(this WebApplication app)
    {
      // Liveness: no DB, no Redis, no auth. This is what the external pinger hits.
      // MapMethods (not MapGet) so HEAD requests also return 200.
      app.MapMethods("/health", new[] { "GET", "HEAD" }, () => Results.Ok(new { status = "ok" }))
         .ExcludeFromDescription();

      // Readiness / warm-up: touches Neon and Redis. Called once on app open.
      app.MapGet("/health/ready", async (
          ApplicationDbContext db, IServiceProvider sp, CancellationToken ct) =>
      {
        var result = await GetReadyAsync(db, sp, ct);
        return Results.Json(
          result,
          statusCode: result.Healthy
            ? StatusCodes.Status200OK
            : StatusCodes.Status503ServiceUnavailable);
      }).ExcludeFromDescription();

      return app;
    }

    private static async Task<ReadyResult> GetReadyAsync(
      ApplicationDbContext db, IServiceProvider sp, CancellationToken ct)
    {
      if (IsFresh(_lastHealthy, out var cached)) return cached!;

      await Gate.WaitAsync(ct);
      try
      {
        // Another caller may have refreshed it while we waited.
        if (IsFresh(_lastHealthy, out cached)) return cached!;

        var sw = Stopwatch.StartNew();
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        cts.CancelAfter(CheckTimeout);

        var dbTask = CheckDbAsync(db, cts.Token);
        var redisTask = CheckRedisAsync(sp, cts.Token);
        await Task.WhenAll(dbTask, redisTask);

        var healthy = dbTask.Result == "ok" && redisTask.Result == "ok";
        var result = new ReadyResult(
          healthy, dbTask.Result, redisTask.Result, sw.ElapsedMilliseconds, DateTime.UtcNow);

        if (healthy) _lastHealthy = result;
        return result;
      }
      finally
      {
        Gate.Release();
      }
    }

    private static bool IsFresh(ReadyResult? r, out ReadyResult? fresh)
    {
      fresh = r;
      return r is not null && DateTime.UtcNow - r.CheckedAtUtc < CacheFor;
    }

    private static async Task<string> CheckDbAsync(ApplicationDbContext db, CancellationToken ct)
    {
      try
      {
        await db.Database.ExecuteSqlRawAsync("SELECT 1", ct);
        return "ok";
      }
      catch (Exception ex)
      {
        return $"error: {ex.GetType().Name}";
      }
    }

    private static async Task<string> CheckRedisAsync(IServiceProvider sp, CancellationToken ct)
    {
      try
      {
        // Resolved inside the try so a Redis connect failure is reported, not thrown.
        var mux = sp.GetRequiredService<IConnectionMultiplexer>();
        await mux.GetDatabase().PingAsync().WaitAsync(ct);
        return "ok";
      }
      catch (Exception ex)
      {
        return $"error: {ex.GetType().Name}";
      }
    }
  }
}