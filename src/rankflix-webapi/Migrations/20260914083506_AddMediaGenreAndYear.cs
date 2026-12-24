using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rankflix.Migrations
{
    /// <inheritdoc />
    public partial class AddMediaGenreAndYear : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("ALTER TABLE media ADD COLUMN IF NOT EXISTS genre text;");
            migrationBuilder.Sql("ALTER TABLE media ADD COLUMN IF NOT EXISTS year integer;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "genre",
                table: "media");

            migrationBuilder.DropColumn(
                name: "year",
                table: "media");
        }
    }
}
