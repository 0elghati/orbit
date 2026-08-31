using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Orbit.Migrations
{
    /// <inheritdoc />
    public partial class AddHabitOccurrences : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AppHabitOccurrences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: true),
                    ScopeId = table.Column<Guid>(type: "uuid", nullable: false),
                    OwnerId = table.Column<Guid>(type: "uuid", nullable: false),
                    HabitId = table.Column<Guid>(type: "uuid", nullable: false),
                    LifeAreaId = table.Column<Guid>(type: "uuid", nullable: false),
                    LocalDate = table.Column<DateOnly>(type: "date", nullable: false),
                    TimeZoneId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    PlannedLocalTime = table.Column<TimeOnly>(type: "time without time zone", nullable: true),
                    PlannedAtUtc = table.Column<DateTime>(type: "timestamp without time zone", nullable: true),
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
                    table.PrimaryKey("PK_AppHabitOccurrences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AppHabitOccurrences_AppHabits_HabitId",
                        column: x => x.HabitId,
                        principalTable: "AppHabits",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_AppHabitOccurrences_AppLifeAreas_LifeAreaId",
                        column: x => x.LifeAreaId,
                        principalTable: "AppLifeAreas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppHabitOccurrences_HabitId",
                table: "AppHabitOccurrences",
                column: "HabitId");

            migrationBuilder.CreateIndex(
                name: "IX_AppHabitOccurrences_LifeAreaId",
                table: "AppHabitOccurrences",
                column: "LifeAreaId");

            migrationBuilder.CreateIndex(
                name: "IX_AppHabitOccurrences_ScopeId_OwnerId_HabitId_LocalDate",
                table: "AppHabitOccurrences",
                columns: new[] { "ScopeId", "OwnerId", "HabitId", "LocalDate" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppHabitOccurrences_ScopeId_OwnerId_LocalDate",
                table: "AppHabitOccurrences",
                columns: new[] { "ScopeId", "OwnerId", "LocalDate" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppHabitOccurrences");
        }
    }
}
