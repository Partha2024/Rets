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
    public async Task<ActionResult<Exercise>> CreateExercise(CreateExerciseRequest request)
    {
      var existingIds = await _context.Exercises
        .Select(e => e.ExerciseId)
        .ToListAsync();

      var nextId = existingIds
        .Select(id => int.TryParse(id, out var number) ? number : 0)
        .DefaultIfEmpty(0)
        .Max() + 1;

      var exercise = new Exercise
      {
        ExerciseId = nextId.ToString(),
        ExerciseName = request.ExerciseName,
        ExerciseImage = request.ExerciseImage,
        ExerciseType = request.ExerciseType,
        MuscleGroup = request.MuscleGroup,
        PrimaryMuscle = request.PrimaryMuscle,
        WeightCalculationType = request.WeightCalculationType,
        SplitExercises = new List<SplitExercise>()
      };

      _context.Exercises.Add(exercise);
      await _context.SaveChangesAsync();
      await _cacheService.RemoveAsync("Exercises");

      return Ok(exercise);
    }

    [HttpPut("{exerciseId}")]
    public async Task<IActionResult> UpdateExercise(string exerciseId, UpdateExerciseRequest request)
    {
      var existingExercise = await _context.Exercises.FindAsync(exerciseId);
      if (existingExercise == null)
      {
        return NotFound();
      }

      existingExercise.ExerciseName = request.ExerciseName;
      existingExercise.ExerciseImage = request.ExerciseImage;
      existingExercise.ExerciseType = request.ExerciseType;
      existingExercise.MuscleGroup = request.MuscleGroup;
      existingExercise.PrimaryMuscle = request.PrimaryMuscle;
      existingExercise.WeightCalculationType = request.WeightCalculationType;

      _context.Entry(existingExercise).State = EntityState.Modified;
      _context.Entry(existingExercise);

      await _context.SaveChangesAsync();
      await _cacheService.RemoveAsync("Exercises");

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