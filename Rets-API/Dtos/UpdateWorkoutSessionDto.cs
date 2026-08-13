public class UpdateWorkoutSessionDto
{
  public required List<UpdateExerciseLogDto> ExerciseLogs { get; set; }
}

public class UpdateExerciseLogDto
{
  public int? LogId { get; set; }
  public string? ExerciseId { get; set; }
  public int SetNumber { get; set; }
  public int? Reps { get; set; }
  public float? Weight { get; set; }
  public int? TimeInSeconds { get; set; }
}