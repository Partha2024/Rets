using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rets_API.Models;
using Rets_API.Data;
using System.Diagnostics;
using Microsoft.Extensions.Caching.Memory;

namespace Rets_API.Controllers
{
  [ApiController]
  [Route("api/[controller]")]
  public class WorkoutSessionController : ControllerBase
  {
    private readonly ApplicationDbContext _context;
    private readonly IMemoryCache _cache;
    private readonly ICacheService _cacheService;

    public WorkoutSessionController(ApplicationDbContext context, IMemoryCache cache, ICacheService cacheService)
    {
      _context = context;
      _cache = cache;
      _cacheService = cacheService;
    }

    [HttpGet("getAllWorkoutSessions")]
    public async Task<IActionResult> GetWorkoutSessions()
    {
      var totalTimer = Stopwatch.StartNew();
      string key = "WorkoutSessions";
      var cacheTimer = Stopwatch.StartNew();
      var cached = await _cacheService.GetAsync<object>(key);
      cacheTimer.Stop();
      // Console.WriteLine($"[Cache] Time: {cacheTimer.ElapsedMilliseconds} ms");
      if (cached != null)
      {
        // Console.WriteLine("[Cache] HIT ✅");
        _ = Task.Run(async () =>
        {
          var dbTimer = Stopwatch.StartNew();
          var fresh = await GetWorkoutSessionsFromDb();
          dbTimer.Stop();
          // Console.WriteLine($"[DB - Background Refresh] {dbTimer.ElapsedMilliseconds} ms");
          await _cacheService.SetAsync(key, fresh, TimeSpan.FromDays(2));
        });
        totalTimer.Stop();
        // Console.WriteLine($"[TOTAL] {totalTimer.ElapsedMilliseconds} ms");
        return Ok(cached);
      }
      // Console.WriteLine("[Cache] MISS ❌");

      var dbQueryTimer = Stopwatch.StartNew();
      var data = await GetWorkoutSessionsFromDb();
      dbQueryTimer.Stop();
      // Console.WriteLine($"[DB] Query Time: {dbQueryTimer.ElapsedMilliseconds} ms");
      await _cacheService.SetAsync(key, data, TimeSpan.FromDays(2));
      totalTimer.Stop();
      // Console.WriteLine($"[TOTAL] {totalTimer.ElapsedMilliseconds} ms");

      return Ok(data);
    }

    private async Task<object> GetWorkoutSessionsFromDb()
    {
      return await _context.WorkoutSessions
      .OrderByDescending(ws => ws.SessionId)
      .Select(session => new
      {
        SessionId = session.SessionId,
        StartTime = session.StartTime,
        Split = new
        {
          session.Split!.SplitId,
          session.Split.SplitName,
          session.Split.DefaultDay
        },
        exerciseLogs = session.ExerciseLogs.Select(log => new
        {
          log.LogId,
          log.ExerciseId,
          ExerciseName = log.Exercise!.ExerciseName,
          log.SetNumber,
          log.Reps,
          log.Weight,
          log.TimeInSeconds
        }).ToList()
      })
      .ToListAsync();
    }

    [HttpGet("getLastWorkoutSession/{splitId}")]
    public async Task<IActionResult> GetLastWorkoutSession(int splitId)
    {
      string key = $"LastWorkoutSession_{splitId}";
      var cached = await _cacheService.GetAsync<object>(key);
      if (cached != null)
      {
        return Ok(cached);
      }
      var result = await GetLastSessionFromDb(splitId);
      await _cacheService.SetAsync(key, result, TimeSpan.FromDays(2));
      return Ok(result);
    }

    private async Task<object?> GetLastSessionFromDb(int splitId)
    {
      #pragma warning disable CS8602 // Dereference of a possibly null reference.
      return await _context.WorkoutSessions
          .Where(ws => ws.SplitId == splitId)
          .OrderByDescending(ws => ws.StartTime)
          .Select(ws => new
          {
            ws.SessionId,
            ws.SplitId,
            ws.StartTime,

            ExerciseLogs = ws.ExerciseLogs
              .Select(log => new
              {
                log.LogId,
                log.ExerciseId,
                log.Exercise.ExerciseName,
                log.SetNumber,
                log.Reps,
                log.Weight,
                log.TimeInSeconds,

                SortOrder = _context.SplitExercises
                      .Where(se => se.SplitId == splitId && se.ExerciseId == log.ExerciseId)
                      .Select(se => se.SortOrder)
                      .FirstOrDefault()
              })
              .OrderBy(x => x.SortOrder)
              .ThenBy(x => x.SetNumber)
              .Select(x => new
              {
                x.LogId,
                x.ExerciseId,
                x.ExerciseName,
                x.SetNumber,
                x.Reps,
                x.Weight,
                x.TimeInSeconds
              })
              .ToList()
          }).FirstOrDefaultAsync();
#pragma warning restore CS8602 // Dereference of a possibly null reference.
    }

    [HttpPost("createSession")]
    public async Task<IActionResult> CreateWorkout([FromBody] WorkoutSessionDto sessionDto)
    {
      var session = new WorkoutSession
      {
        SplitId = sessionDto.SplitId,
        StartTime = sessionDto.StartTime,
        ExerciseLogs = sessionDto.ExerciseLogs.Select(log => new ExerciseLog
        {
          ExerciseId = log.ExerciseId,
          SetNumber = log.SetNumber,
          Reps = log.Reps,
          Weight = log.Weight,
          TimeInSeconds = log.TimeInSeconds
        }).ToList()
      };

      _context.WorkoutSessions.Add(session);
      await _context.SaveChangesAsync();
      await _cacheService.RemoveAsync("WorkoutSessions");
      return Ok(session.SessionId);
    }

    [HttpDelete("deleteWorkoutSession/{sessionId}")]
    public async Task<IActionResult> DeleteWorkoutSession(int sessionId)
    {
      try
      {
        var workoutSession = await _context.WorkoutSessions
            .Include(ws => ws.ExerciseLogs)
            .FirstOrDefaultAsync(ws => ws.SessionId == sessionId);

        if (workoutSession == null)
        {
          return NotFound(new { message = $"Workout Session with ID {sessionId} not found." });
        }

        _context.ExerciseLogs.RemoveRange(workoutSession.ExerciseLogs);
        _context.WorkoutSessions.Remove(workoutSession);
        await _context.SaveChangesAsync();

        await _cacheService.RemoveAsync("WorkoutSessions");

        return Ok(new { message = $"Workout Session with ID {sessionId} and its logs deleted successfully." });
      }
      catch (Exception ex)
      {
        // Log ex
        await _cacheService.RemoveAsync("WorkoutSessions");
        return StatusCode(500, new { error = ex.Message });
      }
    }

    [HttpGet("getWorkoutSession/{sessionId}")]
    public async Task<IActionResult> GetWorkoutSession(int sessionId)
    {
      string key = $"WorkoutSession_{sessionId}";

      var cached = await _cacheService.GetAsync<object>(key);

      if (cached != null)
      {
        return Ok(cached);
      }

      var result = await GetWorkoutSessionFromDb(sessionId);

      if (result == null)
      {
        return NotFound(new
        {
          message = $"Workout Session with ID {sessionId} not found."
        });
      }

      await _cacheService.SetAsync(
          key,
          result,
          TimeSpan.FromDays(2)
      );

      return Ok(result);
    }

    private async Task<object?> GetWorkoutSessionFromDb(int sessionId)
    {
      return await _context.WorkoutSessions
          .Where(ws => ws.SessionId == sessionId)
          .Select(ws => new
          {
            ws.SessionId,
            ws.SplitId,
            ws.StartTime,

            ExerciseLogs = ws.ExerciseLogs
                  .Select(log => new
                  {
                    log.LogId,
                    log.ExerciseId,
                    ExerciseName = log.Exercise!.ExerciseName,
                    log.SetNumber,
                    log.Reps,
                    log.Weight,
                    log.TimeInSeconds,

                    SortOrder = _context.SplitExercises
                          .Where(se =>
                              se.SplitId == ws.SplitId &&
                              se.ExerciseId == log.ExerciseId)
                          .Select(se => se.SortOrder)
                          .FirstOrDefault()
                  })
                  .OrderBy(x => x.SortOrder)
                  .ThenBy(x => x.SetNumber)
                  .Select(x => new
                  {
                    x.LogId,
                    x.ExerciseId,
                    x.ExerciseName,
                    x.SetNumber,
                    x.Reps,
                    x.Weight,
                    x.TimeInSeconds
                  })
                  .ToList()
          })
          .FirstOrDefaultAsync();
    }

    [HttpPatch("updateWorkoutSession/{sessionId}")]
    public async Task<IActionResult> UpdateWorkoutSession(int sessionId, [FromBody] UpdateWorkoutSessionDto sessionDto)
    {
      var strategy = _context.Database.CreateExecutionStrategy();
      return await strategy.ExecuteAsync(async () =>
      {
        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
          var workoutSession = await _context.WorkoutSessions
              .Include(ws => ws.ExerciseLogs)
              .FirstOrDefaultAsync(ws => ws.SessionId == sessionId);

          if (workoutSession == null)
          {
            return NotFound(new
            {
              message = $"Workout Session with ID {sessionId} not found."
            });
          }

          var requestedLogs = sessionDto.ExerciseLogs;

          // Validate only newly added exercises
          var newExerciseIds = requestedLogs
              .Where(log => !log.LogId.HasValue)
              .Where(log => !string.IsNullOrEmpty(log.ExerciseId))
              .Select(log => log.ExerciseId!)
              .Distinct()
              .ToList();

          var validSplitExercises = await _context.SplitExercises
              .Where(se =>
                  se.SplitId == workoutSession.SplitId &&
                  newExerciseIds.Contains(se.ExerciseId))
              .Select(se => se.ExerciseId)
              .ToListAsync();

          var invalidExerciseIds = newExerciseIds
              .Except(validSplitExercises)
              .ToList();

          if (invalidExerciseIds.Any())
          {
              return BadRequest(new
              {
                  message = "One or more newly added exercises do not belong to this workout split.",
                  exerciseIds = invalidExerciseIds
              });
          }

          // Validate LogIds
          var existingLogs = workoutSession.ExerciseLogs.ToList();

          var existingLogIds = existingLogs
              .Select(log => log.LogId)
              .ToHashSet();

          var requestedLogIds = requestedLogs
              .Where(log => log.LogId.HasValue)
              .Select(log => log.LogId!.Value)
              .ToHashSet();

          var invalidLogIds = requestedLogIds
              .Except(existingLogIds)
              .ToList();

          if (invalidLogIds.Any())
          {
            return BadRequest(new
            {
              message = "One or more LogIds do not belong to this workout session.",
              logIds = invalidLogIds
            });
          }

          // UPDATE existing logs / INSERT new logs
          foreach (var requestedLog in requestedLogs)
          {
            if (requestedLog.LogId.HasValue)
            {
              var existingLog = existingLogs
                  .First(log => log.LogId == requestedLog.LogId.Value);

              existingLog.ExerciseId = requestedLog.ExerciseId;
              existingLog.SetNumber = requestedLog.SetNumber;
              existingLog.Reps = requestedLog.Reps;
              _context.Entry(existingLog).Property(x => x.Reps).IsModified = true;
              existingLog.Weight = requestedLog.Weight;
              existingLog.TimeInSeconds = requestedLog.TimeInSeconds;
            }
            else
            {
              // workoutSession.ExerciseLogs.Add(new ExerciseLog
              // {
              //   ExerciseId = requestedLog.ExerciseId,
              //   SetNumber = requestedLog.SetNumber,
              //   Reps = requestedLog.Reps,
              //   Weight = requestedLog.Weight,
              //   TimeInSeconds = requestedLog.TimeInSeconds
              // });
              _context.ExerciseLogs.Add(new ExerciseLog
              {
                SessionId = sessionId,
                ExerciseId = requestedLog.ExerciseId,
                SetNumber = requestedLog.SetNumber,
                Reps = requestedLog.Reps,
                Weight = requestedLog.Weight,
                TimeInSeconds = requestedLog.TimeInSeconds
              });
            }
          }

          // DELETE logs removed from the request
          var logsToDelete = existingLogs
              .Where(log => !requestedLogIds.Contains(log.LogId))
              .ToList();

          _context.ExerciseLogs.RemoveRange(logsToDelete);

          await _context.SaveChangesAsync();
          await transaction.CommitAsync();

          // Invalidate caches
          await _cacheService.RemoveAsync("WorkoutSessions");
          await _cacheService.RemoveAsync($"WorkoutSession_{sessionId}");
          await _cacheService.RemoveAsync($"LastWorkoutSession_{workoutSession.SplitId}");
          return Ok(new
          {
            message = "Workout Session updated successfully.",
            sessionId
          });
        }
        catch (Exception ex)
        {
          await transaction.RollbackAsync();

          return StatusCode(500, new
          {
            message = "An error occurred while updating the workout session.",
            error = ex.Message
          });
        }
      });
    }

  }
}