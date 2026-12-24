using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rankflix.Migrations
{
    /// <inheritdoc />
    public partial class RepairMissingPasswordHash : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // The password_hash column was present in InitialCreate but was missing on
            // deployments where the DB was manually provisioned before EF migrations ran.
            // Adding it here with IF NOT EXISTS makes this migration safe to run on any DB
            // regardless of whether the column already exists.
            migrationBuilder.Sql(@"ALTER TABLE ""user"" ADD COLUMN IF NOT EXISTS password_hash character varying(255) NOT NULL DEFAULT '';");
            migrationBuilder.Sql(@"ALTER TABLE ""user"" ALTER COLUMN password_hash DROP DEFAULT;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // password_hash is a critical auth column — intentionally not dropped on rollback.
        }
    }
}
