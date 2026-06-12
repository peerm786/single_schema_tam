// =============================================================================
// cdc-setup.ts — reads POSTGRES_SCHEMANAME from .env
// =============================================================================
// Tables (renamed):
//   tam_cdc_approval_process      (was: cdc_approval_process)
//   tam_cdc_approval_process_log  (was: cdc_approval_process_logs)
// Archive tables: REMOVED
// =============================================================================

import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

dotenv.config();

const SCHEMA = process.env.POSTGRES_SCHEMANAME;

if (!SCHEMA || SCHEMA.trim() === '') {
  console.error('\n❌  POSTGRES_SCHEMANAME is not set in your .env file.');
  console.error('    Add this line:\n');
  console.error('    POSTGRES_SCHEMANAME=demo\n');
  process.exit(1);
}

const prisma = new PrismaClient();

function buildStatements(s: string): { label: string; sql: string }[] {
  return [
    { label: `Create schema ${s}`, sql: `CREATE SCHEMA IF NOT EXISTS ${s}` },
    { label: 'Index: tam_cdc_ap_status',        sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_ap_status ON ${s}.tam_cdc_approval_process(status)` },
    { label: 'Index: tam_cdc_ap_parent_table',  sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_ap_parent_table ON ${s}.tam_cdc_approval_process(parent_table)` },
    { label: 'Index: tam_cdc_ap_parent_record', sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_ap_parent_record ON ${s}.tam_cdc_approval_process(parent_table, parent_record_id)` },
    { label: 'Index: tam_cdc_ap_pending',       sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_ap_pending ON ${s}.tam_cdc_approval_process(status) WHERE status = 'CREATED'` },
    { label: 'Index: tam_cdc_ap_maker',         sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_ap_maker ON ${s}.tam_cdc_approval_process(maker_id)` },
    { label: 'Index: tam_cdc_ap_maker_ts',      sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_ap_maker_ts ON ${s}.tam_cdc_approval_process(maker_ts)` },
    { label: 'Index: tam_cdc_apl_approval',     sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_apl_approval ON ${s}.tam_cdc_approval_process_log(approval_id)` },
    { label: 'Index: tam_cdc_apl_entity_type',  sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_apl_entity_type ON ${s}.tam_cdc_approval_process_log(entity_type)` },
    { label: 'Index: tam_cdc_apl_parent_log',   sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_apl_parent_log ON ${s}.tam_cdc_approval_process_log(parent_log_id)` },
    { label: 'Index: tam_cdc_apl_table',        sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_apl_table ON ${s}.tam_cdc_approval_process_log(table_name)` },
    { label: 'Index: tam_cdc_apl_original GIN', sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_apl_original ON ${s}.tam_cdc_approval_process_log USING GIN (original_data)` },
    { label: 'Index: tam_cdc_apl_modified GIN', sql: `CREATE INDEX IF NOT EXISTS idx_tam_cdc_apl_modified ON ${s}.tam_cdc_approval_process_log USING GIN (modified_data)` },
    {
      label: 'Function: get_table_schema',
      sql: `CREATE OR REPLACE FUNCTION ${s}.get_table_schema(p_table_name text)
      RETURNS text LANGUAGE plpgsql AS $$
      DECLARE v_schema TEXT;
      BEGIN
        SELECT table_schema INTO v_schema FROM information_schema.tables
        WHERE table_name = p_table_name AND table_schema NOT IN ('pg_catalog','information_schema')
        ORDER BY CASE WHEN table_schema='public' THEN 0 WHEN table_schema='${s}' THEN 1 ELSE 2 END LIMIT 1;
        RETURN v_schema;
      END; $$`,
    },
    {
      label: 'Function: get_column_type',
      sql: `CREATE OR REPLACE FUNCTION ${s}.get_column_type(p_table_name text, p_column_name text, p_schema text DEFAULT NULL)
      RETURNS text LANGUAGE plpgsql AS $$
      DECLARE v_type TEXT;
      BEGIN
        SELECT data_type INTO v_type FROM information_schema.columns
        WHERE table_name=p_table_name AND column_name=p_column_name AND (p_schema IS NULL OR table_schema=p_schema) LIMIT 1;
        IF v_type IS NULL THEN
          SELECT data_type INTO v_type FROM information_schema.columns
          WHERE lower(table_name)=lower(p_table_name) AND lower(column_name)=lower(p_column_name) LIMIT 1;
        END IF;
        RETURN v_type;
      END; $$`,
    },
    {
      label: 'Function: column_exists',
      sql: `CREATE OR REPLACE FUNCTION ${s}.column_exists(p_table_name text, p_column_name text, p_schema text DEFAULT NULL)
      RETURNS boolean LANGUAGE plpgsql AS $$
      DECLARE v_schema TEXT;
      BEGIN
        IF p_schema IS NOT NULL THEN v_schema:=p_schema; ELSE v_schema:=${s}.get_table_schema(p_table_name); END IF;
        RETURN ${s}.get_column_type(p_table_name, p_column_name, v_schema) IS NOT NULL;
      END; $$`,
    },
    {
      label: 'Function: get_timestamp_column',
      sql: `CREATE OR REPLACE FUNCTION ${s}.get_timestamp_column(p_table_name text, p_type text DEFAULT 'modified', p_schema text DEFAULT NULL)
      RETURNS text LANGUAGE plpgsql AS $$
      DECLARE v_schema TEXT;
      BEGIN
        IF p_schema IS NOT NULL THEN v_schema:=p_schema; ELSE v_schema:=${s}.get_table_schema(p_table_name); END IF;
        IF p_type='modified' THEN
          IF ${s}.get_column_type(p_table_name,'trs_modified_date',v_schema) IS NOT NULL THEN RETURN 'trs_modified_date';
          ELSIF ${s}.get_column_type(p_table_name,'updated_at',v_schema)     IS NOT NULL THEN RETURN 'updated_at';
          ELSIF ${s}.get_column_type(p_table_name,'modified_at',v_schema)    IS NOT NULL THEN RETURN 'modified_at';
          ELSIF ${s}.get_column_type(p_table_name,'modified_date',v_schema)  IS NOT NULL THEN RETURN 'modified_date';
          ELSIF ${s}.get_column_type(p_table_name,'update_date',v_schema)    IS NOT NULL THEN RETURN 'update_date';
          END IF;
        ELSE
          IF ${s}.get_column_type(p_table_name,'trs_created_date',v_schema) IS NOT NULL THEN RETURN 'trs_created_date';
          ELSIF ${s}.get_column_type(p_table_name,'created_at',v_schema)    IS NOT NULL THEN RETURN 'created_at';
          ELSIF ${s}.get_column_type(p_table_name,'created_date',v_schema)  IS NOT NULL THEN RETURN 'created_date';
          ELSIF ${s}.get_column_type(p_table_name,'create_date',v_schema)   IS NOT NULL THEN RETURN 'create_date';
          END IF;
        END IF;
        RETURN NULL;
      END; $$`,
    },
    {
      label: 'Function: calculate_changed_fields',
      sql: `CREATE OR REPLACE FUNCTION ${s}.calculate_changed_fields(p_original jsonb, p_modified jsonb)
      RETURNS text[] LANGUAGE plpgsql AS $$
      DECLARE v_changed TEXT[]:='{}'; v_key TEXT;
      BEGIN
        IF p_original IS NULL OR p_modified IS NULL THEN RETURN v_changed; END IF;
        FOR v_key IN SELECT jsonb_object_keys(p_modified) LOOP
          IF (p_original->>v_key) IS DISTINCT FROM (p_modified->>v_key) THEN v_changed:=array_append(v_changed,v_key); END IF;
        END LOOP;
        RETURN v_changed;
      END; $$`,
    },
    {
      label: 'Function: fetch_record_json',
      sql: `CREATE OR REPLACE FUNCTION ${s}.fetch_record_json(p_table_name text, p_record_id text, p_record_id_column text DEFAULT 'id', p_schema text DEFAULT NULL)
      RETURNS jsonb LANGUAGE plpgsql AS $$
      DECLARE v_sql TEXT; v_col_type TEXT; v_result JSONB; v_schema TEXT;
      BEGIN
        IF p_schema IS NOT NULL THEN v_schema:=p_schema; ELSE v_schema:=${s}.get_table_schema(p_table_name); END IF;
        IF v_schema IS NULL THEN RAISE NOTICE 'Table % not found',p_table_name; RETURN NULL; END IF;
        v_col_type:=${s}.get_column_type(p_table_name,p_record_id_column,v_schema);
        IF v_col_type IS NULL THEN RAISE NOTICE 'Column % not found',p_record_id_column; RETURN NULL; END IF;
        v_sql:=format('SELECT row_to_json(t)::JSONB FROM %I.%I t WHERE %I=$1::%s',v_schema,p_table_name,p_record_id_column,v_col_type);
        EXECUTE v_sql INTO v_result USING p_record_id;
        RETURN v_result;
      EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'Error: %',SQLERRM; RETURN NULL;
      END; $$`,
    },
    {
      label: 'Function: get_record_version',
      sql: `CREATE OR REPLACE FUNCTION ${s}.get_record_version(p_table_name text, p_record_id text, p_record_id_column text DEFAULT 'id', p_schema text DEFAULT NULL)
      RETURNS integer LANGUAGE plpgsql AS $$
      DECLARE v_sql TEXT; v_col_type TEXT; v_version INTEGER; v_schema TEXT;
      BEGIN
        IF p_schema IS NOT NULL THEN v_schema:=p_schema; ELSE v_schema:=${s}.get_table_schema(p_table_name); END IF;
        IF v_schema IS NULL THEN RETURN 1; END IF;
        v_col_type:=${s}.get_column_type(p_table_name,p_record_id_column,v_schema);
        IF v_col_type IS NULL THEN RETURN 1; END IF;
        IF ${s}.get_column_type(p_table_name,'v_no',v_schema) IS NOT NULL THEN
          v_sql:=format('SELECT COALESCE(v_no,1) FROM %I.%I WHERE %I=$1::%s',v_schema,p_table_name,p_record_id_column,v_col_type);
          EXECUTE v_sql INTO v_version USING p_record_id;
        ELSE v_version:=1; END IF;
        RETURN COALESCE(v_version,1);
      EXCEPTION WHEN OTHERS THEN RETURN 1;
      END; $$`,
    },
    {
      label: 'Function: request_change_with_children',
      sql: `CREATE OR REPLACE FUNCTION ${s}.request_change_with_children(
        p_parent_table text, p_operation_type text,
        p_parent_record_id text DEFAULT NULL, p_parent_id_column text DEFAULT 'id',
        p_parent_changes jsonb DEFAULT '{}', p_children jsonb DEFAULT '[]',
        p_maker_id text DEFAULT NULL, p_maker_remarks text DEFAULT NULL, p_schema text DEFAULT NULL
      ) RETURNS bigint LANGUAGE plpgsql AS $$
      DECLARE
        v_approval_id BIGINT; v_parent_log_id BIGINT;
        v_parent_original JSONB; v_parent_modified JSONB; v_parent_version INTEGER; v_parent_changed TEXT[];
        v_schema TEXT; v_child JSONB; v_child_original JSONB; v_child_modified JSONB;
        v_child_version INTEGER; v_child_changed TEXT[]; v_child_op TEXT; v_child_table TEXT;
        v_child_record_id TEXT; v_child_id_col TEXT; v_child_fk_col TEXT; v_child_changes JSONB;
        v_trs_modified_date TIMESTAMPTZ;
      BEGIN
        IF p_operation_type NOT IN ('INSERT','UPDATE','DELETE') THEN RAISE EXCEPTION 'Invalid operation type: %',p_operation_type; END IF;
        IF p_operation_type IN ('UPDATE','DELETE') AND p_parent_record_id IS NULL THEN RAISE EXCEPTION 'parent_record_id required for % operation',p_operation_type; END IF;
        IF p_operation_type IN ('INSERT','UPDATE') AND (p_parent_changes IS NULL OR p_parent_changes='{}'::JSONB) THEN RAISE EXCEPTION 'parent_changes required for % operation',p_operation_type; END IF;
        IF p_schema IS NOT NULL THEN v_schema:=p_schema; ELSE v_schema:=${s}.get_table_schema(p_parent_table); END IF;
        IF v_schema IS NULL THEN RAISE EXCEPTION 'Table % not found',p_parent_table; END IF;
        IF p_operation_type IN ('UPDATE','DELETE') THEN
          IF EXISTS (SELECT 1 FROM ${s}.tam_cdc_approval_process WHERE parent_table=p_parent_table AND parent_record_id=p_parent_record_id AND status='CREATED') THEN
            RAISE EXCEPTION 'Pending approval already exists for %.%',p_parent_table,p_parent_record_id; END IF;
        END IF;
        IF p_operation_type IN ('UPDATE','DELETE') THEN
          v_parent_original:=${s}.fetch_record_json(p_parent_table,p_parent_record_id,p_parent_id_column,v_schema);
          IF v_parent_original IS NULL THEN RAISE EXCEPTION 'Parent record not found: %.%=%',p_parent_table,p_parent_id_column,p_parent_record_id; END IF;
          v_parent_version:=${s}.get_record_version(p_parent_table,p_parent_record_id,p_parent_id_column,v_schema);
        END IF;
        IF p_operation_type='INSERT' THEN
          v_parent_modified:=p_parent_changes; v_parent_original:=NULL; v_parent_changed:=ARRAY(SELECT jsonb_object_keys(p_parent_changes));
        ELSIF p_operation_type='UPDATE' THEN
          v_parent_modified:=v_parent_original||p_parent_changes;
          v_parent_changed:=${s}.calculate_changed_fields(v_parent_original,v_parent_modified);
          IF array_length(v_parent_changed,1) IS NULL AND p_children='[]'::JSONB THEN RAISE NOTICE 'No changes detected'; RETURN NULL; END IF;
        ELSIF p_operation_type='DELETE' THEN
          v_parent_modified:=NULL; v_parent_changed:=ARRAY(SELECT jsonb_object_keys(v_parent_original));
        END IF;
        v_trs_modified_date:=(p_parent_changes->>'trs_modified_date')::TIMESTAMPTZ;
        INSERT INTO ${s}.tam_cdc_approval_process (parent_table,parent_record_id,parent_id_column,operation_type,record_version,status,maker_id,maker_remarks,trs_modified_date)
        VALUES (p_parent_table,p_parent_record_id,p_parent_id_column,p_operation_type,v_parent_version,'CREATED',p_maker_id,p_maker_remarks,v_trs_modified_date)
        RETURNING approval_id INTO v_approval_id;
        INSERT INTO ${s}.tam_cdc_approval_process_log (approval_id,entity_type,parent_log_id,table_name,table_schema,record_id,record_id_column,fk_column,fk_value,operation_type,original_data,modified_data,changed_fields,record_version,trs_modified_date)
        VALUES (v_approval_id,'PARENT',NULL,p_parent_table,v_schema,p_parent_record_id,p_parent_id_column,NULL,NULL,p_operation_type,v_parent_original,v_parent_modified,v_parent_changed,v_parent_version,v_trs_modified_date)
        RETURNING log_id INTO v_parent_log_id;
        FOR v_child IN SELECT * FROM jsonb_array_elements(p_children) LOOP
          v_child_table:=v_child->>'table_name'; v_child_op:=v_child->>'operation_type';
          v_child_record_id:=v_child->>'record_id'; v_child_id_col:=COALESCE(v_child->>'record_id_column','id');
          v_child_fk_col:=v_child->>'fk_column'; v_child_changes:=COALESCE(v_child->'changes','{}');
          IF v_child_op NOT IN ('INSERT','UPDATE','DELETE','NO_CHANGE') THEN RAISE EXCEPTION 'Invalid child op: %',v_child_op; END IF;
          IF v_child_op IN ('UPDATE','DELETE') THEN
            IF v_child_record_id IS NULL THEN RAISE EXCEPTION 'record_id required for child %',v_child_op; END IF;
            v_child_original:=${s}.fetch_record_json(v_child_table,v_child_record_id,v_child_id_col,COALESCE(v_child->>'schema',v_schema));
            IF v_child_original IS NULL THEN RAISE EXCEPTION 'Child record not found: %.%=%',v_child_table,v_child_id_col,v_child_record_id; END IF;
            v_child_version:=${s}.get_record_version(v_child_table,v_child_record_id,v_child_id_col,COALESCE(v_child->>'schema',v_schema));
          ELSE v_child_original:=NULL; v_child_version:=NULL; END IF;
          IF v_child_op='INSERT' THEN v_child_modified:=v_child_changes; v_child_changed:=ARRAY(SELECT jsonb_object_keys(v_child_changes));
          ELSIF v_child_op='UPDATE' THEN v_child_modified:=v_child_original||v_child_changes; v_child_changed:=${s}.calculate_changed_fields(v_child_original,v_child_modified);
          ELSIF v_child_op='DELETE' THEN v_child_modified:=NULL; v_child_changed:=ARRAY(SELECT jsonb_object_keys(v_child_original));
          ELSIF v_child_op='NO_CHANGE' THEN v_child_modified:=v_child_original; v_child_changed:='{}'::TEXT[]; END IF;
          INSERT INTO ${s}.tam_cdc_approval_process_log (approval_id,entity_type,parent_log_id,table_name,table_schema,record_id,record_id_column,fk_column,fk_value,operation_type,original_data,modified_data,changed_fields,record_version,trs_modified_date)
          VALUES (v_approval_id,'CHILD',v_parent_log_id,v_child_table,COALESCE(v_child->>'schema',v_schema),v_child_record_id,v_child_id_col,v_child_fk_col,v_child->>'fk_value',v_child_op,v_child_original,v_child_modified,v_child_changed,v_child_version,COALESCE((v_child_changes->>'trs_modified_date')::TIMESTAMPTZ,v_trs_modified_date));
        END LOOP;
        RETURN v_approval_id;
      END; $$`,
    },
    {
      label: 'Function: request_change',
      sql: `CREATE OR REPLACE FUNCTION ${s}.request_change(
        p_table_name text, p_operation_type text, p_record_id text DEFAULT NULL, p_record_id_column text DEFAULT 'id',
        p_changes jsonb DEFAULT '{}', p_maker_id text DEFAULT NULL, p_maker_remarks text DEFAULT NULL, p_schema text DEFAULT NULL
      ) RETURNS bigint LANGUAGE plpgsql AS $$
      BEGIN
        RETURN ${s}.request_change_with_children(p_parent_table:=p_table_name,p_operation_type:=p_operation_type,
          p_parent_record_id:=p_record_id,p_parent_id_column:=p_record_id_column,p_parent_changes:=p_changes,
          p_children:='[]'::JSONB,p_maker_id:=p_maker_id,p_maker_remarks:=p_maker_remarks,p_schema:=p_schema);
      END; $$`,
    },
    {
      label: 'Function: approve_change',
      sql: `CREATE OR REPLACE FUNCTION ${s}.approve_change(p_approval_id bigint, p_checker_id text, p_checker_remarks text DEFAULT NULL, p_foureye_check boolean DEFAULT true)
      RETURNS boolean LANGUAGE plpgsql AS $$
      DECLARE
        v_header ${s}.tam_cdc_approval_process%ROWTYPE; v_log RECORD; v_current_version INTEGER;
        v_sql TEXT; v_columns TEXT; v_values TEXT; v_updates TEXT; v_new_record_id TEXT;
        v_col_type TEXT; v_parent_new_id TEXT; v_schema TEXT; v_ts_column TEXT; v_has_v_no BOOLEAN; v_has_is_active BOOLEAN;
      BEGIN
        SELECT * INTO v_header FROM ${s}.tam_cdc_approval_process WHERE approval_id=p_approval_id FOR UPDATE;
        IF NOT FOUND THEN RAISE EXCEPTION 'Approval not found: %',p_approval_id; END IF;
        IF v_header.status!='CREATED' THEN RAISE EXCEPTION 'Cannot approve status: %',v_header.status; END IF;
        IF (v_header.maker_id=p_checker_id) AND p_foureye_check THEN RAISE EXCEPTION 'Maker and checker cannot be same person'; END IF;
        FOR v_log IN SELECT * FROM ${s}.tam_cdc_approval_process_log WHERE approval_id=p_approval_id ORDER BY entity_type DESC,log_id LOOP
          IF v_log.operation_type='NO_CHANGE' THEN CONTINUE; END IF;
          IF v_log.table_schema IS NOT NULL THEN v_schema:=v_log.table_schema; ELSE v_schema:=${s}.get_table_schema(v_log.table_name); END IF;
          IF v_schema IS NULL THEN RAISE EXCEPTION 'Table % not found',v_log.table_name; END IF;
          v_col_type:=${s}.get_column_type(v_log.table_name,v_log.record_id_column,v_schema);
          v_ts_column:=${s}.get_timestamp_column(v_log.table_name,'modified',v_schema);
          v_has_v_no:=${s}.column_exists(v_log.table_name,'v_no',v_schema);
          v_has_is_active:=${s}.column_exists(v_log.table_name,'is_active',v_schema);
          IF v_log.operation_type IN ('UPDATE','DELETE') THEN
            v_current_version:=${s}.get_record_version(v_log.table_name,v_log.record_id,v_log.record_id_column,v_schema);
            IF v_current_version IS NULL THEN
              UPDATE ${s}.tam_cdc_approval_process SET status='REJECTED',checker_id='SYSTEM',checker_ts=NOW(),
                checker_remarks=format('Record no longer exists: %s.%s',v_log.table_name,v_log.record_id),apply_error='RECORD_DELETED'
              WHERE approval_id=p_approval_id; RETURN FALSE; END IF;
            IF v_log.record_version IS NOT NULL AND v_current_version!=v_log.record_version THEN
              UPDATE ${s}.tam_cdc_approval_process SET status='REJECTED',checker_id='SYSTEM',checker_ts=NOW(),
                checker_remarks=format('Concurrent modification: %s.%s',v_log.table_name,v_log.record_id),
                apply_error=format('VERSION_MISMATCH: expected %s found %s',v_log.record_version,v_current_version)
              WHERE approval_id=p_approval_id; RETURN FALSE; END IF;
          END IF;
          CASE v_log.operation_type
            WHEN 'INSERT' THEN
              SELECT string_agg(quote_ident(key),', '),string_agg(CASE WHEN value='null' OR value IS NULL THEN 'NULL' ELSE quote_literal(value) END,', ')
              INTO v_columns,v_values FROM jsonb_each_text(v_log.modified_data);
              IF v_log.entity_type='CHILD' AND v_log.fk_column IS NOT NULL AND v_parent_new_id IS NOT NULL THEN
                v_columns:=v_columns||', '||quote_ident(v_log.fk_column); v_values:=v_values||', '||quote_literal(v_parent_new_id); END IF;
              v_sql:=format('INSERT INTO %I.%I (%s) VALUES (%s) RETURNING %I::TEXT',v_schema,v_log.table_name,v_columns,v_values,v_log.record_id_column);
              EXECUTE v_sql INTO v_new_record_id;
              IF v_log.entity_type='PARENT' THEN v_parent_new_id:=v_new_record_id;
                UPDATE ${s}.tam_cdc_approval_process SET parent_record_id=v_new_record_id WHERE approval_id=p_approval_id; END IF;
              UPDATE ${s}.tam_cdc_approval_process_log SET record_id=v_new_record_id WHERE log_id=v_log.log_id;
            WHEN 'UPDATE' THEN
              SELECT string_agg(format('%I=%s',key,CASE WHEN value='null' OR value IS NULL THEN 'NULL' ELSE quote_literal(value) END),', ')
              INTO v_updates FROM jsonb_each_text(v_log.modified_data) WHERE key=ANY(v_log.changed_fields);
              IF v_updates IS NOT NULL AND v_updates!='' THEN
                IF v_ts_column IS NOT NULL THEN v_updates:=v_updates||format(', %I=NOW()',v_ts_column); END IF;
                IF v_has_v_no THEN v_updates:=v_updates||', v_no=COALESCE(v_no,1)+1'; END IF;
                v_sql:=format('UPDATE %I.%I SET %s WHERE %I=$1::%s',v_schema,v_log.table_name,v_updates,v_log.record_id_column,v_col_type);
                EXECUTE v_sql USING v_log.record_id; END IF;
            WHEN 'DELETE' THEN
              IF v_has_is_active THEN
                v_sql:=format('UPDATE %I.%I SET is_active=FALSE',v_schema,v_log.table_name);
                IF v_ts_column IS NOT NULL THEN v_sql:=v_sql||format(', %I=NOW()',v_ts_column); END IF;
                v_sql:=v_sql||format(' WHERE %I=$1::%s',v_log.record_id_column,v_col_type); EXECUTE v_sql USING v_log.record_id;
              ELSE
                v_sql:=format('DELETE FROM %I.%I WHERE %I=$1::%s',v_schema,v_log.table_name,v_log.record_id_column,v_col_type);
                EXECUTE v_sql USING v_log.record_id; END IF;
          END CASE;
        END LOOP;
        UPDATE ${s}.tam_cdc_approval_process SET status='APPROVED',checker_id=p_checker_id,checker_ts=NOW(),checker_remarks=p_checker_remarks WHERE approval_id=p_approval_id;
        RETURN TRUE;
      EXCEPTION WHEN OTHERS THEN UPDATE ${s}.tam_cdc_approval_process SET apply_error=SQLERRM WHERE approval_id=p_approval_id; RAISE;
      END; $$`,
    },
    {
      label: 'Function: reject_change',
      sql: `CREATE OR REPLACE FUNCTION ${s}.reject_change(p_approval_id bigint, p_checker_id text, p_checker_remarks text DEFAULT NULL, p_foureye_check boolean DEFAULT true)
      RETURNS boolean LANGUAGE plpgsql AS $$
      DECLARE v_header ${s}.tam_cdc_approval_process%ROWTYPE;
      BEGIN
        SELECT * INTO v_header FROM ${s}.tam_cdc_approval_process WHERE approval_id=p_approval_id FOR UPDATE;
        IF NOT FOUND THEN RAISE EXCEPTION 'Approval not found: %',p_approval_id; END IF;
        IF v_header.status!='CREATED' THEN RAISE EXCEPTION 'Cannot reject status: %',v_header.status; END IF;
        IF (v_header.maker_id=p_checker_id) AND p_foureye_check THEN RAISE EXCEPTION 'Maker and checker cannot be same person'; END IF;
        UPDATE ${s}.tam_cdc_approval_process SET status='REJECTED',checker_id=p_checker_id,checker_ts=NOW(),checker_remarks=p_checker_remarks WHERE approval_id=p_approval_id;
        RETURN TRUE;
      END; $$`,
    },
    {
      label: 'Function: cancel_request',
      sql: `CREATE OR REPLACE FUNCTION ${s}.cancel_request(p_approval_id bigint, p_maker_id text, p_remarks text DEFAULT NULL)
      RETURNS boolean LANGUAGE plpgsql AS $$
      DECLARE v_header ${s}.tam_cdc_approval_process%ROWTYPE;
      BEGIN
        SELECT * INTO v_header FROM ${s}.tam_cdc_approval_process WHERE approval_id=p_approval_id FOR UPDATE;
        IF NOT FOUND THEN RAISE EXCEPTION 'Approval not found: %',p_approval_id; END IF;
        IF v_header.status!='CREATED' THEN RAISE EXCEPTION 'Can only cancel CREATED requests'; END IF;
        IF v_header.maker_id!=p_maker_id THEN RAISE EXCEPTION 'Only the original maker can cancel'; END IF;
        UPDATE ${s}.tam_cdc_approval_process SET status='REJECTED',checker_id=p_maker_id,checker_ts=NOW(),checker_remarks=COALESCE(p_remarks,'Cancelled by maker') WHERE approval_id=p_approval_id;
        RETURN TRUE;
      END; $$`,
    },
    {
      label: 'Function: get_pending_approvals',
      sql: `CREATE OR REPLACE FUNCTION ${s}.get_pending_approvals(p_table_name text DEFAULT NULL, p_maker_id text DEFAULT NULL, p_limit integer DEFAULT 10)
      RETURNS TABLE(approval_id bigint,parent_table text,parent_record_id text,operation_type text,maker_id text,maker_ts timestamptz,pending_duration interval,child_count bigint)
      LANGUAGE plpgsql AS $$
      BEGIN
        RETURN QUERY SELECT h.approval_id,h.parent_table,h.parent_record_id,h.operation_type,h.maker_id,h.maker_ts,NOW()-h.maker_ts,
          (SELECT COUNT(*) FROM ${s}.tam_cdc_approval_process_log l WHERE l.approval_id=h.approval_id AND l.entity_type='CHILD')
        FROM ${s}.tam_cdc_approval_process h WHERE h.status='CREATED'
          AND (p_table_name IS NULL OR h.parent_table=p_table_name) AND (p_maker_id IS NULL OR h.maker_id=p_maker_id)
        ORDER BY h.maker_ts LIMIT p_limit;
      END; $$`,
    },
    {
      label: 'Function: get_audit_trail',
      sql: `CREATE OR REPLACE FUNCTION ${s}.get_audit_trail(p_table_name text, p_record_id text)
      RETURNS TABLE(approval_id bigint,log_id bigint,entity_type text,operation_type text,status text,original_data jsonb,modified_data jsonb,changed_fields text[],maker_id text,maker_ts timestamptz,checker_id text,checker_ts timestamptz)
      LANGUAGE plpgsql AS $$
      BEGIN
        RETURN QUERY
        SELECT h.approval_id,l.log_id,l.entity_type,l.operation_type,h.status,l.original_data,l.modified_data,l.changed_fields,h.maker_id,h.maker_ts,h.checker_id,h.checker_ts
        FROM ${s}.tam_cdc_approval_process h
        JOIN ${s}.tam_cdc_approval_process_log l ON h.approval_id=l.approval_id
        WHERE l.table_name=p_table_name AND l.record_id=p_record_id
        ORDER BY h.maker_ts DESC;
      END; $$`,
    },
    {
      label: 'Function: approve_all_pending',
      sql: `CREATE OR REPLACE FUNCTION ${s}.approve_all_pending(p_table_name text, p_checker_id text, p_checker_remarks text DEFAULT 'Bulk approved')
      RETURNS TABLE(total_found integer,approved integer,failed integer,details jsonb) LANGUAGE plpgsql AS $$
      DECLARE v_approval_id BIGINT; v_result BOOLEAN; v_total INTEGER:=0; v_approved INTEGER:=0; v_failed INTEGER:=0; v_details JSONB:='[]';
      BEGIN
        FOR v_approval_id IN SELECT ap.approval_id FROM ${s}.tam_cdc_approval_process ap WHERE ap.parent_table=p_table_name AND ap.status='CREATED' ORDER BY ap.approval_id LOOP
          v_total:=v_total+1;
          BEGIN
            SELECT ${s}.approve_change(v_approval_id,p_checker_id,p_checker_remarks) INTO v_result;
            IF v_result THEN v_approved:=v_approved+1; v_details:=v_details||jsonb_build_object('approval_id',v_approval_id,'status','approved');
            ELSE v_failed:=v_failed+1; v_details:=v_details||jsonb_build_object('approval_id',v_approval_id,'status','failed','error','Version mismatch or record deleted'); END IF;
          EXCEPTION WHEN OTHERS THEN v_failed:=v_failed+1; v_details:=v_details||jsonb_build_object('approval_id',v_approval_id,'status','error','error',SQLERRM); END;
        END LOOP;
        RETURN QUERY SELECT v_total,v_approved,v_failed,v_details;
      END; $$`,
    },
    {
      label: 'Function: approve_change_by_record',
      sql: `CREATE OR REPLACE FUNCTION ${s}.approve_change_by_record(p_table_name text, p_record_id text DEFAULT NULL, p_checker_id text DEFAULT NULL, p_checker_remarks text DEFAULT NULL)
      RETURNS TABLE(approval_id bigint,success boolean,message text) LANGUAGE plpgsql AS $$
      DECLARE v_approval_id BIGINT; v_result BOOLEAN;
      BEGIN
        SELECT ap.approval_id INTO v_approval_id FROM ${s}.tam_cdc_approval_process ap
        WHERE ap.parent_table=p_table_name AND (p_record_id IS NULL OR ap.parent_record_id=p_record_id) AND ap.status='CREATED' ORDER BY ap.approval_id LIMIT 1;
        IF v_approval_id IS NULL THEN RETURN QUERY SELECT NULL::BIGINT,FALSE,format('No pending approval found for %s.%s',p_table_name,COALESCE(p_record_id,'*'))::TEXT; RETURN; END IF;
        SELECT ${s}.approve_change(v_approval_id,p_checker_id,p_checker_remarks) INTO v_result;
        RETURN QUERY SELECT v_approval_id,v_result,CASE WHEN v_result THEN 'Approved successfully' ELSE 'Approval failed - check apply_error' END::TEXT;
      END; $$`,
    },
    {
      label: 'Function: reject_change_by_record',
      sql: `CREATE OR REPLACE FUNCTION ${s}.reject_change_by_record(p_table_name text, p_record_id text DEFAULT NULL, p_checker_id text DEFAULT NULL, p_checker_remarks text DEFAULT NULL)
      RETURNS TABLE(approval_id bigint,success boolean,message text) LANGUAGE plpgsql AS $$
      DECLARE v_approval_id BIGINT; v_result BOOLEAN;
      BEGIN
        SELECT ap.approval_id INTO v_approval_id FROM ${s}.tam_cdc_approval_process ap
        WHERE ap.parent_table=p_table_name AND (p_record_id IS NULL OR ap.parent_record_id=p_record_id) AND ap.status='CREATED' ORDER BY ap.approval_id LIMIT 1;
        IF v_approval_id IS NULL THEN RETURN QUERY SELECT NULL::BIGINT,FALSE,format('No pending approval found for %s.%s',p_table_name,COALESCE(p_record_id,'*'))::TEXT; RETURN; END IF;
        SELECT ${s}.reject_change(v_approval_id,p_checker_id,p_checker_remarks) INTO v_result;
        RETURN QUERY SELECT v_approval_id,v_result,'Rejected successfully'::TEXT;
      END; $$`,
    },
    {
      label: 'View: vw_pending_approvals',
      sql: `CREATE OR REPLACE VIEW ${s}.vw_pending_approvals AS
      SELECT h.approval_id,h.parent_table,h.parent_record_id,h.operation_type,h.maker_id,h.maker_ts,h.maker_remarks,NOW()-h.maker_ts AS pending_duration,
        (SELECT original_data FROM ${s}.tam_cdc_approval_process_log WHERE approval_id=h.approval_id AND entity_type='PARENT') AS parent_original,
        (SELECT modified_data FROM ${s}.tam_cdc_approval_process_log WHERE approval_id=h.approval_id AND entity_type='PARENT') AS parent_modified,
        (SELECT COUNT(*) FROM ${s}.tam_cdc_approval_process_log WHERE approval_id=h.approval_id AND entity_type='CHILD') AS child_count,
        (SELECT jsonb_agg(jsonb_build_object('table_name',table_name,'record_id',record_id,'operation',operation_type))
         FROM ${s}.tam_cdc_approval_process_log WHERE approval_id=h.approval_id AND entity_type='CHILD') AS children_summary
      FROM ${s}.tam_cdc_approval_process h WHERE h.status='CREATED' ORDER BY h.maker_ts`,
    },
    {
      label: 'View: vw_change_details',
      sql: `CREATE OR REPLACE VIEW ${s}.vw_change_details AS
      SELECT h.approval_id,h.parent_table,h.parent_record_id,h.status,h.maker_id,h.maker_ts,h.checker_id,h.checker_ts,
        l.log_id,l.entity_type,l.table_name,l.record_id,l.operation_type AS entity_operation,
        l.original_data,l.modified_data,l.changed_fields,l.fk_column,l.fk_value
      FROM ${s}.tam_cdc_approval_process h
      JOIN ${s}.tam_cdc_approval_process_log l ON h.approval_id=l.approval_id
      ORDER BY h.approval_id,l.entity_type DESC,l.log_id`,
    },
    {
      label: 'View: vw_pending_by_table',
      sql: `CREATE OR REPLACE VIEW ${s}.vw_pending_by_table AS
      SELECT parent_table,COUNT(*) AS pending_count,
        SUM((SELECT COUNT(*) FROM ${s}.tam_cdc_approval_process_log l WHERE l.approval_id=h.approval_id AND l.entity_type='CHILD')) AS total_child_changes,
        MIN(maker_ts) AS oldest_request,MAX(maker_ts) AS newest_request
      FROM ${s}.tam_cdc_approval_process h WHERE status='CREATED' GROUP BY parent_table ORDER BY pending_count DESC`,
    },
    {
      label: 'View: vw_change_comparison',
      sql: `CREATE OR REPLACE VIEW ${s}.vw_change_comparison AS
      SELECT l.approval_id,l.log_id,l.entity_type,l.table_name,l.record_id,l.operation_type,l.changed_fields,
        jsonb_pretty(l.original_data) AS original_formatted,jsonb_pretty(l.modified_data) AS modified_formatted,
        (SELECT jsonb_object_agg(field,jsonb_build_object('from',l.original_data->>field,'to',l.modified_data->>field))
         FROM unnest(l.changed_fields) AS field) AS changes_comparison
      FROM ${s}.tam_cdc_approval_process_log l
      JOIN ${s}.tam_cdc_approval_process h ON l.approval_id=h.approval_id
      WHERE h.status='CREATED' ORDER BY l.approval_id,l.entity_type DESC,l.log_id`,
    },
  ];
}

async function main() {
  console.log(`\n🚀 CDC Setup`);
  console.log(`   Schema : ${SCHEMA}  (from POSTGRES_SCHEMANAME in .env)`);

  const statements = buildStatements(SCHEMA!.toLowerCase());
  console.log(`   Total  : ${statements.length} statements\n`);

  let passed = 0;
  let failed = 0;

  for (const { label, sql } of statements) {
    try {
      await prisma.$executeRawUnsafe(sql.trim());
      console.log(`   ✅  ${label}`);
      passed++;
    } catch (err: any) {
      console.error(`   ❌  ${label}`);
      console.error(`       ${err.message}\n`);
      failed++;
    }
  }

  console.log(`\n─────────────────────────────────────`);
  console.log(`   Schema  : ${SCHEMA}`);
  console.log(`   ✅ Passed : ${passed}`);
  if (failed > 0) console.log(`   ❌ Failed : ${failed}`);
  console.log(`─────────────────────────────────────\n`);

  if (failed > 0) process.exit(1);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());