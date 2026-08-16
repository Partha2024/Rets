using Rets_API.Models;

public class UpdateExerciseRequest
{
    public required string ExerciseName { get; set; }
    public required string ExerciseImage { get; set; }
    public required string ExerciseType { get; set; }
    public required string MuscleGroup { get; set; }
    public required string PrimaryMuscle { get; set; }
    public required WeightCalculationType WeightCalculationType { get; set; }
}