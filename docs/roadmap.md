# Roadmap

## Fase 0 — Fundamentos
- [x] Crear repositorio privado.
- [x] Definir visión extensible a varios dominios.
- [x] Documentar arquitectura y modelo conceptual.
- [ ] Incorporar código fuente actual y revisar su estado real.
- [ ] Resguardar y validar la exportación de datos del usuario.

## Fase 1 — Núcleo funcional
- [ ] Separar interfaz, casos de uso, dominio y persistencia.
- [ ] Mantener diseño minimalista actual.
- [ ] Migrar almacenamiento local a IndexedDB con respaldo y migración.
- [ ] Implementar biblioteca, estados, puntuaciones, notas y cola.
- [ ] Validar importación/exportación.

## Fase 2 — Catálogos
- [ ] Adaptador de libros.
- [ ] Adaptador de películas.
- [ ] Normalización de autores, directores, géneros y formatos.
- [ ] Resolver duplicados e identificadores externos.

## Fase 3 — Recomendador
- [ ] Perfil global y perfiles por dominio.
- [ ] Señales positivas y negativas diferenciadas.
- [ ] Preferencias temporales.
- [ ] Diversificación y descubrimiento fuera de la zona de confort.
- [ ] Explicación de recomendaciones.

## Fase 4 — Nuevos dominios
- [ ] Series.
- [ ] Anime como formato/vista transversal y, si se justifica, catálogo específico.
- [ ] Música (álbumes y canciones).
- [ ] Otros dominios según necesidad.

## Fase 5 — Escalabilidad
- [ ] Backend y autenticación.
- [ ] Sincronización entre dispositivos.
- [ ] PostgreSQL y políticas de aislamiento por usuario.
- [ ] Despliegue y observabilidad.

Las fases futuras no son compromisos de implementación inmediata; se revisarán según el uso real.