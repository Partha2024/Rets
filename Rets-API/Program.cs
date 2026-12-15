using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using Rets_API.Data;
using DotNetEnv;
using StackExchange.Redis;
using System.Text.Json;
using System.Text.Json.Serialization;
using Npgsql;
using Rets_API;

var builder = WebApplication.CreateBuilder(args);

// Load environment variables from .env file if in development mode
if (builder.Environment.IsDevelopment())
{
  Env.Load();
}

string? redisConnectionString = Environment.GetEnvironmentVariable("REDIS_CONNECTIONSTRING"); 
if (string.IsNullOrWhiteSpace(redisConnectionString))
{
  throw new InvalidOperationException("Redis connection string is not configured.");
}

// builder.Services.AddSingleton<IConnectionMultiplexer>(sp =>
// {
//   return ConnectionMultiplexer.Connect(redisConnectionString);
// });
builder.Services.AddSingleton<IConnectionMultiplexer>(_ =>
{
  var options = ConfigurationOptions.Parse(redisConnectionString);
  options.AbortOnConnectFail = false;   // keep retrying in the background
  options.ConnectTimeout = 10000;
  return ConnectionMultiplexer.Connect(options);
});

builder.Services.AddControllers()
  .AddJsonOptions(options =>
  {
    options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
  });


// ⛔ Disable HTTPS redirection
builder.Services.Configure<Microsoft.AspNetCore.HttpsPolicy.HttpsRedirectionOptions>(options =>
{
  options.HttpsPort = null;
});


builder.Services.AddMemoryCache();
builder.Services.AddScoped<ICacheService, HybridCacheService>();
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter());
    });


// Access the environment variables
// string connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ?? Environment.GetEnvironmentVariable("DATABASE_URL");
string? connectionString = Environment.GetEnvironmentVariable("DATABASE_URL"); 
if (string.IsNullOrWhiteSpace(connectionString))
  throw new InvalidOperationException("DATABASE_URL is not configured.");

var csb = new NpgsqlConnectionStringBuilder(connectionString)
{
  MaxPoolSize = 5,
  ConnectionIdleLifetime = 60   // seconds
};

builder.Services.AddDbContext<ApplicationDbContext>(options =>
  options.UseNpgsql(csb.ConnectionString, npgsqlOptions =>
  {
    npgsqlOptions.EnableRetryOnFailure(maxRetryCount: 3, maxRetryDelay: TimeSpan.FromSeconds(5), errorCodesToAdd: null);
    npgsqlOptions.CommandTimeout(60);
  }).UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking));


builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
  c.SwaggerDoc("v1", new OpenApiInfo { Title = "My API", Version = "v1" });
});

builder.Services.AddCors(options =>
{
  options.AddDefaultPolicy(policy =>
  {
    policy.WithOrigins(
          "http://localhost:8100",
          "https://rets-backend.onrender.com",
          "capacitor://localhost",
          "https://localhost",
          "http://10.78.177.197:8100"
      )
      .AllowAnyHeader()
      .AllowAnyMethod();
  });
});


builder.Configuration.AddJsonFile("appsettings.json", optional: false, reloadOnChange: true);
var app = builder.Build();

app.UseCors();

if (app.Environment.IsDevelopment() || app.Environment.IsProduction())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "My API V1");
    });
}

app.UseAuthorization();

app.MapHealthEndpoints();
app.MapControllers();

app.Run();