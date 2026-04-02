import sql from "mssql";

import { getSqlServerPool } from "@/lib/sqlserver";

import { verifyPassword } from "./password";

type AdminUserRow = {
  id: number;
  full_name: string;
  username: string;
  email: string;
  password_hash: string;
  role: string;
  is_active: boolean;
};

export type AuthenticatedUser = {
  id: number;
  fullName: string;
  username: string;
  email: string;
  role: string;
};

function mapAdminUser(row: AdminUserRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    username: row.username,
    email: row.email,
    role: row.role,
    isActive: row.is_active,
    passwordHash: row.password_hash,
  };
}

export async function ensureAuthSchema() {
  const pool = await getSqlServerPool();

  await pool.request().batch(`
    IF OBJECT_ID(N'dbo.admin_users', N'U') IS NULL
    BEGIN
      CREATE TABLE dbo.admin_users (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        full_name NVARCHAR(150) NOT NULL,
        username NVARCHAR(100) NOT NULL,
        email NVARCHAR(255) NOT NULL,
        password_hash NVARCHAR(255) NOT NULL,
        role NVARCHAR(50) NOT NULL
          CONSTRAINT DF_admin_users_role DEFAULT ('admin'),
        is_active BIT NOT NULL
          CONSTRAINT DF_admin_users_is_active DEFAULT (1),
        created_at DATETIMEOFFSET NOT NULL
          CONSTRAINT DF_admin_users_created_at DEFAULT SYSDATETIMEOFFSET(),
        updated_at DATETIMEOFFSET NOT NULL
          CONSTRAINT DF_admin_users_updated_at DEFAULT SYSDATETIMEOFFSET()
      );

      CREATE UNIQUE INDEX UX_admin_users_username
      ON dbo.admin_users (username);

      CREATE UNIQUE INDEX UX_admin_users_email
      ON dbo.admin_users (email);
    END

    IF COL_LENGTH('dbo.admin_users', 'username') IS NULL
    BEGIN
      EXEC(N'
        ALTER TABLE dbo.admin_users
        ADD username NVARCHAR(100) NULL;
      ');

      EXEC(N'
        UPDATE dbo.admin_users
        SET username = LOWER(
          CASE
            WHEN email LIKE ''%@%'' THEN LEFT(email, CHARINDEX(''@'', email) - 1)
            ELSE CONCAT(''user'', id)
          END
        )
        WHERE username IS NULL;
      ');

      EXEC(N'
        ALTER TABLE dbo.admin_users
        ALTER COLUMN username NVARCHAR(100) NOT NULL;
      ');
    END

    IF NOT EXISTS (
      SELECT 1
      FROM sys.indexes
      WHERE name = 'UX_admin_users_username'
        AND object_id = OBJECT_ID(N'dbo.admin_users')
    )
    BEGIN
      CREATE UNIQUE INDEX UX_admin_users_username
      ON dbo.admin_users (username);
    END

    IF NOT EXISTS (
      SELECT 1
      FROM sys.indexes
      WHERE name = 'UX_admin_users_email'
        AND object_id = OBJECT_ID(N'dbo.admin_users')
    )
    BEGIN
      CREATE UNIQUE INDEX UX_admin_users_email
      ON dbo.admin_users (email);
    END
  `);
}

async function findUserByIdentifier(identifier: string) {
  await ensureAuthSchema();

  const pool = await getSqlServerPool();
  const result = await pool
    .request()
    .input("identifier", sql.NVarChar(255), identifier)
    .query<AdminUserRow>(`
      SELECT TOP (1)
        id,
        full_name,
        username,
        email,
        password_hash,
        role,
        is_active
      FROM dbo.admin_users
      WHERE username = @identifier OR email = @identifier
    `);

  const row = result.recordset[0];

  return row ? mapAdminUser(row) : null;
}

export async function authenticateUser(identifier: string, password: string) {
  const user = await findUserByIdentifier(identifier.trim().toLowerCase());

  if (!user || !user.isActive) {
    return null;
  }

  const passwordMatches = await verifyPassword(password, user.passwordHash);

  if (!passwordMatches) {
    return null;
  }

  const authenticatedUser: AuthenticatedUser = {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    role: user.role,
  };

  return authenticatedUser;
}
