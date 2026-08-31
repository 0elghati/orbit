using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Orbit.Migrations
{
    /// <inheritdoc />
    public partial class AddOccurrenceCompletions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "CompletedAtUtc",
                table: "AppHabitOccurrences",
                type: "timestamp without time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CompletedHabitVersionId",
                table: "AppHabitOccurrences",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "CompletedLocalDate",
                table: "AppHabitOccurrences",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CompletedTargetMinutes",
                table: "AppHabitOccurrences",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CompletedVersionMode",
                table: "AppHabitOccurrences",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CompletedVersionTitle",
                table: "AppHabitOccurrences",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CompletionClientMutationId",
                table: "AppHabitOccurrences",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CompletionTimeZoneId",
                table: "AppHabitOccurrences",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "AppHabitOccurrences",
                type: "integer",
                nullable: false,
                defaultValue: 1);

            migrationBuilder.CreateIndex(
                name: "IX_AppHabitOccurrences_ScopeId_OwnerId_CompletionClientMutatio~",
                table: "AppHabitOccurrences",
                columns: new[] { "ScopeId", "OwnerId", "CompletionClientMutationId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppHabitOccurrences_ScopeId_OwnerId_CompletionClientMutatio~",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletedAtUtc",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletedHabitVersionId",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletedLocalDate",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletedTargetMinutes",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletedVersionMode",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletedVersionTitle",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletionClientMutationId",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "CompletionTimeZoneId",
                table: "AppHabitOccurrences");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "AppHabitOccurrences");
        }
    }
}
