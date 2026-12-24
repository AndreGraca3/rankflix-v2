using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rankflix.Migrations
{
    /// <inheritdoc />
    public partial class AddRankGroupSuggestions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                CREATE TABLE IF NOT EXISTS rank_group_suggestions (
                    id uuid NOT NULL DEFAULT gen_random_uuid(),
                    group_id integer NOT NULL,
                    tmdb_id integer NOT NULL,
                    added_by integer NOT NULL,
                    added_at timestamp with time zone NOT NULL DEFAULT now(),
                    CONSTRAINT ""PK_rank_group_suggestions"" PRIMARY KEY (id),
                    CONSTRAINT ""FK_rank_group_suggestions_media_tmdb_id""
                        FOREIGN KEY (tmdb_id) REFERENCES media (tmdb_id) ON DELETE RESTRICT,
                    CONSTRAINT ""FK_rank_group_suggestions_rank_group_group_id""
                        FOREIGN KEY (group_id) REFERENCES rank_group (id) ON DELETE CASCADE,
                    CONSTRAINT ""FK_rank_group_suggestions_user_added_by""
                        FOREIGN KEY (added_by) REFERENCES ""user"" (id) ON DELETE RESTRICT
                );
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_rank_group_suggestions_group_id_tmdb_id""
                    ON rank_group_suggestions (group_id, tmdb_id);
                CREATE INDEX IF NOT EXISTS ""IX_rank_group_suggestions_added_by""
                    ON rank_group_suggestions (added_by);
                CREATE INDEX IF NOT EXISTS ""IX_rank_group_suggestions_tmdb_id""
                    ON rank_group_suggestions (tmdb_id);
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "rank_group_suggestions");
        }
    }
}
