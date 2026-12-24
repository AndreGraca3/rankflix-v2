using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rankflix.Migrations
{
    /// <inheritdoc />
    public partial class AddRefreshTokenRotationGracePeriod : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("ALTER TABLE refresh_token ADD COLUMN IF NOT EXISTS replaced_by_value uuid;");
            migrationBuilder.Sql("ALTER TABLE refresh_token ADD COLUMN IF NOT EXISTS used_at timestamp with time zone;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "replaced_by_value",
                table: "refresh_token");

            migrationBuilder.DropColumn(
                name: "used_at",
                table: "refresh_token");
        }
    }
}
