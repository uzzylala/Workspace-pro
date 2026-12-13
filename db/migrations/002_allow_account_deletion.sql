BEGIN;

ALTER TABLE tasks ALTER COLUMN created_by DROP NOT NULL;
ALTER TABLE tasks DROP CONSTRAINT tasks_created_by_fkey;
ALTER TABLE tasks ADD CONSTRAINT tasks_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES neon_auth."user"(id) ON DELETE SET NULL;

ALTER TABLE workspace_invitations ALTER COLUMN invited_by DROP NOT NULL;
ALTER TABLE workspace_invitations DROP CONSTRAINT workspace_invitations_invited_by_fkey;
ALTER TABLE workspace_invitations ADD CONSTRAINT workspace_invitations_invited_by_fkey
  FOREIGN KEY (invited_by) REFERENCES neon_auth."user"(id) ON DELETE SET NULL;

COMMIT;
