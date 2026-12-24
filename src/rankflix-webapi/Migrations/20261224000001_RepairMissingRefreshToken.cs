using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rankflix.Migrations
{
    /// <inheritdoc />
    public partial class RepairMissingRefreshToken : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // The refresh_token table was dropped by an older SwapToSupabaseAuth migration
            // that was later reverted in code but never rolled back in the DB.
            // Recreate it with IF NOT EXISTS so this is safe to run on any DB state.
            migrationBuilder.Sql(@"
                CREATE TABLE IF NOT EXISTS refresh_token (
                    value uuid NOT NULL DEFAULT gen_random_uuid(),
                    created_at timestamp with time zone NOT NULL DEFAULT now(),
                    user_id integer NOT NULL,
                    replaced_by_value uuid,
                    used_at timestamp with time zone,
                    CONSTRAINT ""PK_refresh_token"" PRIMARY KEY (value),
                    CONSTRAINT ""FK_refresh_token_user_user_id""
                        FOREIGN KEY (user_id) REFERENCES ""user"" (id) ON DELETE CASCADE
                );
                CREATE INDEX IF NOT EXISTS ""IX_refresh_token_user_id"" ON refresh_token (user_id);
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "refresh_token");
        }
    }
}
