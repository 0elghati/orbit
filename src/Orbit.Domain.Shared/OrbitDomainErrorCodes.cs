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
    public const string OccurrenceTimeZoneInvalid = "Orbit:Occurrences:TimeZoneInvalid";
}
