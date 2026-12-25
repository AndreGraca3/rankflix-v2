using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rankflix.Migrations
{
    /// <inheritdoc />
    public partial class AddGroupInvites : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                CREATE TABLE IF NOT EXISTS rank_group_invite (
                    token varchar(48) NOT NULL,
                    group_id integer NOT NULL,
                    created_by integer NOT NULL,
                    created_at timestamp with time zone NOT NULL DEFAULT now(),
                    expires_at timestamp with time zone NOT NULL,
                    CONSTRAINT ""PK_rank_group_invite"" PRIMARY KEY (token),
                    CONSTRAINT ""FK_rank_group_invite_rank_group_group_id""
                        FOREIGN KEY (group_id) REFERENCES rank_group (id) ON DELETE CASCADE,
                    CONSTRAINT ""FK_rank_group_invite_user_created_by""
                        FOREIGN KEY (created_by) REFERENCES ""user"" (id) ON DELETE RESTRICT
                );
                CREATE INDEX IF NOT EXISTS ""IX_rank_group_invite_group_id""
                    ON rank_group_invite (group_id);
                CREATE INDEX IF NOT EXISTS ""IX_rank_group_invite_created_by""
                    ON rank_group_invite (created_by);
                CREATE INDEX IF NOT EXISTS ""IX_rank_group_invite_expires_at""
                    ON rank_group_invite (expires_at);
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "rank_group_invite");
        }
    }
}
