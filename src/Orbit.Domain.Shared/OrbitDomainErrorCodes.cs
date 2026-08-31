namespace Orbit;

public static class OrbitDomainErrorCodes
{
    public const string LifeAreaNameAlreadyExists = "Orbit:LifeAreas:NameAlreadyExists";
    public const string LifeAreaImportanceOutOfRange = "Orbit:LifeAreas:ImportanceOutOfRange";
    public const string LifeAreaDisplayOrderOutOfRange = "Orbit:LifeAreas:DisplayOrderOutOfRange";
    public const string HabitLifeAreaUnavailable = "Orbit:Habits:LifeAreaUnavailable";
    public const string HabitWeekdayMaskInvalid = "Orbit:Habits:WeekdayMaskInvalid";
    public const string HabitVersionTargetInvalid = "Orbit:Habits:VersionTargetInvalid";
    public const string HabitVersionOrderInvalid = "Orbit:Habits:VersionOrderInvalid";
    public const string HabitVersionDefinitionInvalid = "Orbit:Habits:VersionDefinitionInvalid";
    public const string FirstOrbitStepInvalid = "Orbit:FirstOrbit:StepInvalid";
    public const string FirstOrbitAlreadyCompleted = "Orbit:FirstOrbit:AlreadyCompleted";
    public const string OccurrenceTimeZoneInvalid = "Orbit:Occurrences:TimeZoneInvalid";
    public const string OccurrenceAlreadyCompleted = "Orbit:Occurrences:AlreadyCompleted";
    public const string OccurrenceCompletionMutationConflict = "Orbit:Occurrences:CompletionMutationConflict";
    public const string OccurrenceHabitVersionUnavailable = "Orbit:Occurrences:HabitVersionUnavailable";
}
