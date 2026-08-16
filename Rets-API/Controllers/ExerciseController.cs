using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rets_API.Data;
using Rets_API.Models;

namespace Rets_API.Controllers
{
  [ApiController]
  [Route("api/[controller]")]
  public class ExerciseController : ControllerBase
  {
    private readonly ApplicationDbContext _context;
    private readonly ICacheService _cacheService;

    private const string ExercisesCacheKey = "Exercises";
    private static readonly TimeSpan CacheExpiry = TimeSpan.FromDays(2);

    public ExerciseController(ApplicationDbContext context, ICacheService cacheService)
    {
      _context = context;
      _cacheService = cacheService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Exercise>>> GetExercises()
    {
      var cached = await _cacheService.GetAsync<List<Exercise>>(ExercisesCacheKey);

      if (cached != null)
      {
        // Refresh cache in background
        _ = Task.Run(async () =>
        {
          var fresh = await _context.Exercises
            .AsNoTracking()
            .ToListAsync();

          await _cacheService.SetAsync(
            ExercisesCacheKey,
            fresh,
            CacheExpiry);
        });

        return Ok(cached);
      }

      var exercises = await _context.Exercises
        .AsNoTracking()
        .ToListAsync();

      await _cacheService.SetAsync(
        ExercisesCacheKey,
        exercises,
        CacheExpiry);

      return Ok(exercises);
    }

    [HttpGet("{exerciseId}")]
    public async Task<ActionResult<Exercise>> GetExercise(string exerciseId)
    {
      var cached = await _cacheService.GetAsync<List<Exercise>>(ExercisesCacheKey);

      if (cached != null)
      {
        var cachedExercise = cached.FirstOrDefault(e => e.ExerciseId == exerciseId);
        if (cachedExercise != null)
        {
          return Ok(cachedExercise);
        }
        return NotFound();
      }

      var exercise = await _context.Exercises
        .AsNoTracking()
        .FirstOrDefaultAsync(e => e.ExerciseId == exerciseId);

      if (exercise == null)
      {
        return NotFound();
      }

      return Ok(exercise);
    }

    [HttpPost]
    public async Task<ActionResult<Exercise>> CreateExercise(Exercise exercise)
    {
      var existingIds = await _context.Exercises
        .Select(e => e.ExerciseId)
        .ToListAsync();

      var maxId = existingIds
        .Where(id => int.TryParse(id, out _))
        .Select(int.Parse)
        .DefaultIfEmpty(0)
        .Max();

      exercise.ExerciseId = (maxId + 1).ToString();
      _context.Exercises.Add(exercise);
      await _context.SaveChangesAsync();

      await _cacheService.RemoveAsync(ExercisesCacheKey);

      return CreatedAtAction(nameof(GetExercise), new { exerciseId = exercise.ExerciseId },exercise);
    }


    [HttpPut("{exerciseId}")]
    public async Task<IActionResult> UpdateExercise(string exerciseId, Exercise exercise)
    {
      if (exerciseId != exercise.ExerciseId)
      {
        return BadRequest(
          "Exercise ID in URL and request body do not match.");
      }

      var existingExercise = await _context.Exercises.FindAsync(exerciseId);

      if (existingExercise == null)
      {
        return NotFound();
      }

      _context.Entry(existingExercise).CurrentValues.SetValues(exercise);
      await _context.SaveChangesAsync();
      await _cacheService.RemoveAsync(ExercisesCacheKey);

      return NoContent();
    }

    [HttpDelete("{exerciseId}")]
    public async Task<IActionResult> DeleteExercise(string exerciseId)
    {
      var exercise = await _context.Exercises.FindAsync(exerciseId);

      if (exercise == null)
      {
        return NotFound();
      }

      _context.Exercises.Remove(exercise);
      await _context.SaveChangesAsync();
      await _cacheService.RemoveAsync(ExercisesCacheKey);

      return NoContent();
    }
  }

}