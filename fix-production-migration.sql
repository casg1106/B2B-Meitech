-- Script para resolver el problema de migración en producción
-- Ejecutar este script DIRECTAMENTE en la base de datos de producción desde el dashboard de Vercel Postgres

-- PASO 1: Eliminar la migración fallida de la tabla de migraciones
DELETE FROM _prisma_migrations 
WHERE migration_name = 'manual_add_events_constraints';

-- PASO 2: Verificar el estado final de las migraciones
SELECT migration_name, finished_at, started_at, rolled_back_at 
FROM _prisma_migrations 
ORDER BY started_at DESC;

-- Una vez ejecutado este script, hacer push de los cambios y Vercel podrá deployar correctamente

