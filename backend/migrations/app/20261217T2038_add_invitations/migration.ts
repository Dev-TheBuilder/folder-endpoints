#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/16b4511c3f271f576213802cf969ba93f499070bca2a4fbbf574869a6d0520eb/contract';
import endContract from '../../snapshots/16b4511c3f271f576213802cf969ba93f499070bca2a4fbbf574869a6d0520eb/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/2c5b3e9b7448d663287a69622592b6c464c30ca1b4f29e1c98167b9e61319a9d/contract';
import startContract from '../../snapshots/2c5b3e9b7448d663287a69622592b6c464c30ca1b4f29e1c98167b9e61319a9d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'invitations',
        columns: [
          col('accepted_at', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('created_at', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('expires_at', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('inviter_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('revoked_at', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('role', '"WorkspaceRole"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'WorkspaceRole' } },
          }),
          col('token_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('workspace_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invitations',
        index: 'invitations_inviter_id_idx',
        columns: ['inviter_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'invitations',
        index: 'invitations_token_hash_key',
        columns: ['token_hash'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'invitations',
        index: 'invitations_workspace_id_email_idx',
        columns: ['workspace_id', 'email'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invitations',
        foreignKey: {
          name: 'invitations_workspace_id_fkey',
          columns: ['workspace_id'],
          references: { schema: 'public', table: 'workspaces', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'invitations',
        foreignKey: {
          name: 'invitations_inviter_id_fkey',
          columns: ['inviter_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
