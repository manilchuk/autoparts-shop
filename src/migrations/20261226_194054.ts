import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_season" AS ENUM('літня', 'зимова', 'всесезонна');
  ALTER TABLE "products" ADD COLUMN "width" numeric;
  ALTER TABLE "products" ADD COLUMN "height" numeric;
  ALTER TABLE "products" ADD COLUMN "diameter" numeric;
  ALTER TABLE "products" ADD COLUMN "season" "enum_products_season";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP COLUMN "width";
  ALTER TABLE "products" DROP COLUMN "height";
  ALTER TABLE "products" DROP COLUMN "diameter";
  ALTER TABLE "products" DROP COLUMN "season";
  DROP TYPE "public"."enum_products_season";`)
}
