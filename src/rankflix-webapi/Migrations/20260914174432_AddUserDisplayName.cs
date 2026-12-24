using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rankflix.Migrations
{
    /// <inheritdoc />
    public partial class AddUserDisplayName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"ALTER TABLE ""user"" ADD COLUMN IF NOT EXISTS display_name character varying(60) NOT NULL DEFAULT '';");
            migrationBuilder.Sql(@"UPDATE ""user"" SET display_name = username WHERE display_name = '';");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "display_name",
                table: "user");
        }
    }
}
