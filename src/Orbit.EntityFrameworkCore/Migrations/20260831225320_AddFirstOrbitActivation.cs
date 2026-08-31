using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Orbit.Migrations
{
    /// <inheritdoc />
    public partial class AddFirstOrbitActivation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AppRhythmProfiles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: true),
                    ScopeId = table.Column<Guid>(type: "uuid", nullable: false),
                    OwnerId = table.Column<Guid>(type: "uuid", nullable: false),
                    Status = table.Column<int>(type: "integer", nullable: false),
                    CurrentStep = table.Column<int>(type: "integer", nullable: false),
                    TimeZoneId = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    FirstDayOfWeek = table.Column<int>(type: "integer", nullable: true),
                    LifeAreaName = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: true),
                    Outcome = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: true),
                    HabitName = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                    DefaultActionTitle = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                    DefaultTargetMinutes = table.Column<int>(type: "integer", nullable: true),
                    HasFlexibleVersion = table.Column<bool>(type: "boolean", nullable: false),
                    MinimumActionTitle = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                    MinimumTargetMinutes = table.Column<int>(type: "integer", nullable: true),
                    WeekdayMask = table.Column<int>(type: "integer", nullable: true),
                    PreferredTime = table.Column<TimeOnly>(type: "time without time zone", nullable: true),
                    ReminderSetupConsidered = table.Column<bool>(type: "boolean", nullable: false),
                    WantsReminder = table.Column<bool>(type: "boolean", nullable: false),
                    CompletedOnboardingVersion = table.Column<int>(type: "integer", nullable: true),
                    CompletedAtUtc = table.Column<DateTime>(type: "timestamp without time zone", nullable: true),
                    CompletionClientMutationId = table.Column<Guid>(type: "uuid", nullable: true),
                    CreatedLifeAreaId = table.Column<Guid>(type: "uuid", nullable: true),
                    CreatedHabitId = table.Column<Guid>(type: "uuid", nullable: true),
                    ExtraProperties = table.Column<string>(type: "text", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uuid", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "timestamp without time zone", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uuid", nullable: true),
                    IsDeleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    DeleterId = table.Column<Guid>(type: "uuid", nullable: true),
                    DeletionTime = table.Column<DateTime>(type: "timestamp without time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppRhythmProfiles", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppRhythmProfiles_ScopeId_OwnerId",
                table: "AppRhythmProfiles",
                columns: new[] { "ScopeId", "OwnerId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppRhythmProfiles_ScopeId_OwnerId_CompletionClientMutationId",
                table: "AppRhythmProfiles",
                columns: new[] { "ScopeId", "OwnerId", "CompletionClientMutationId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppRhythmProfiles_ScopeId_Status_CurrentStep",
                table: "AppRhythmProfiles",
                columns: new[] { "ScopeId", "Status", "CurrentStep" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppRhythmProfiles");
        }
    }
}
