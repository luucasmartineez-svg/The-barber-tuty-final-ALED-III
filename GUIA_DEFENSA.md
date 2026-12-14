# Guía simple para defender The Barber Tuty

## Presentación (aprox. 1 minuto)

«Nuestro proyecto se llama **The Barber Tuty** y es un sistema para administrar una barbería. Tiene un catálogo de servicios, una sección de clientes y una agenda de turnos. El administrador puede gestionar todos esos datos, mientras que el barbero puede consultar servicios y trabajar con los turnos. La aplicación fue realizada en Angular con componentes separados por funcionalidades y puede conectarse a MockAPI para guardar los datos».

## 1. ¿Qué es un componente y dónde está?

Es una parte visible de la pantalla que tiene código TypeScript y una plantilla HTML. Por ejemplo, `src/app/features/clientes/pages/clientes-list.component.ts` contiene la lógica y `clientes-list.component.html` muestra la tabla. `AppComponent` tiene el menú y `<router-outlet>` que muestra las páginas.

## 2. ¿Qué es un servicio y dónde está?

Un servicio contiene tareas y lógica que pueden reutilizar diferentes componentes. No dibuja pantallas. Por ejemplo, `src/app/features/productos/services/productos.service.ts` es el responsable de las consultas de productos; tiene `listar`, `obtener`, `crear`, `editar` y `eliminar`. `ClientesService` y `TurnosService` tienen las mismas operaciones para sus modelos. Se inyectan con `inject()`. La lógica general está en `core/services`, como `AuthService` (sesión), `ApiConfigService` (URL de MockAPI).

## 3. ¿Dónde se usa Angular Material?

En el login (`features/auth/login.component.html`), formularios de servicio, cliente y turno (`mat-form-field`, `matInput`, `mat-select`, `mat-checkbox`, `mat-flat-button`) y tarjetas del panel (`mat-card`). Se importan los módulos Material en los componentes standalone que los usan.

## 4. ¿Cómo funciona el CRUD? ¿Por dónde viajan los datos?

Ejemplo al agregar un cliente:

1. Hacemos clic en «Nuevo cliente» (`routerLink`).
2. Angular carga `ClienteFormComponent` y el usuario completa un formulario reactivo.
3. `Validators` comprueba nombres, correo y teléfono.
4. Si el formulario es válido, `guardar()` arma un objeto `ClienteInput`.
5. El componente llama a `ClientesService.crear(dato)`.
6. El servicio llama a `HttpClient.post` hacia `/clientes` de MockAPI.
7. MockAPI responde; al tener éxito, Router navega a `/clientes`.
8. La lista pide datos con un GET y muestra la información actualizada.

Editar usa `PUT /clientes/:id`; eliminar usa `DELETE /clientes/:id`; consultar usa `GET /clientes`. En modo demostración, se usa `DemoDataService` que persiste en localStorage: **para la entrega final hay que conectar MockAPI**.

## 5. ¿Qué es una interfaz de modelo de datos?

`Cliente`, `Producto` y `Turno` en `src/app/core/models/` definen propiedades y tipos. Por ejemplo, `Turno` tiene `clienteId` y `productoId` que hacen referencia a los registros de cliente y producto, y `fecha`/`hora` como strings en formatos determinados. Las interfaces ayudan a evitar errores en el código. No generan tablas ni bases de datos por sí solas.

## 6. ¿Por qué la fecha y la hora son string?

`fecha` se guarda como `YYYY-MM-DD` y `hora` como `HH:mm`: son formatos que permiten evitar cambios inesperados por zonas horarias y facilitan ordenar y comparar reservas. Antes de guardar el sistema convierte la fecha/hora seleccionada en valores para validar si son futuros. Un número no sirve para el teléfono porque podría perder ceros iniciales.

## 7. ¿Cómo se seleccionan horarios disponibles?

`src/app/features/turnos/utils/horarios.util.ts` genera horarios de 30 minutos entre las 9 y las 18:30. La función `horarioDisponible()` mira el servicio elegido (su duración), los turnos ya reservados y verifica que no se crucen. Además, excluye fechas pasadas, domingos y servicios que terminen después de las 19. `TurnoFormComponent` ofrece solo los horarios calculados; vuelve a consultar los turnos justo antes de guardar.

**Límite:** MockAPI no ofrece una transacción que impida dos reservas simultáneas en dispositivos distintos. En una app real se validaría también en el servidor.

## 8. ¿Qué es el Router y qué es routerLink?

`src/app/app.routes.ts` define a qué componente corresponde cada URL. `routerLink` es el enlace que permite ir a una pantalla sin recargar toda la página. `Router.navigate(['/clientes'])` permite navegar desde TypeScript luego de guardar. Con `ActivatedRoute` leemos el `id` en URLs como `/clientes/editar/3`. `router-outlet` es el lugar donde se presenta el componente de la ruta actual.

## 9. ¿Dónde hay Lazy Loading y para qué sirve?

En `app.routes.ts` las rutas de `productos`, `clientes` y `turnos` usan `loadChildren`; cada feature tiene su propio archivo `.routes.ts`. Varias páginas internas usan `loadComponent`. De esta forma Angular descarga el código de una funcionalidad cuando es necesario, sin exigir cargarla toda desde el inicio. Probar DevTools → Network → JS y navegar por primera vez a `/clientes`.

## 10. ¿Dónde están los formularios reactivos?

En las pantallas `*-form.component.ts` y en login: `FormBuilder`, `ReactiveFormsModule`, `formControlName` y `Validators.required`, `.email`, `.pattern`, `.min`, `.max`, `.minLength` y `.maxLength`. Si los datos son inválidos, se bloquea el guardado y se muestran mensajes de error.

## 11. ¿Dónde se utilizan pipes y directivas?

Pipes: `CurrencyPipe` para mostrar los precios en pesos, `DatePipe` para fechas, `AsyncPipe` para mostrar listas basadas en Observables, y `DuracionPipe` propio en `shared/pipes/duracion.pipe.ts` para convertir `60` en `1 h`.

Directivas: `@if` y `@for` para renderizar elementos condicionales y listas. La directiva personalizada `EstadoTurnoDirective` en `shared/directives/estado-turno.directive.ts` pinta cada estado con un estilo diferente usando `Renderer2`.

## 12. ¿Cómo se comunican los componentes?

`BuscadorComponent` en `shared/components/buscador` emite el texto con `@Output() cambio` y las listas lo reciben con `(cambio)="buscar($event)"`. El placeholder se recibe con `@Input()`. También se usa `BehaviorSubject` y `Observable` para comunicar cambios de búsqueda y recarga dentro del flujo de datos.

## 13. ¿Qué son login, logout, localStorage y Guards?

`AuthService` valida las dos cuentas de prueba, guarda un objeto `Sesion` en `localStorage`, lo recupera tras F5 y lo elimina al cerrar sesión. `authGuard` impide abrir pantallas protegidas sin sesión y `roleGuard` controla rutas que solo son para admin. Por ejemplo, el barbero que escriba `/clientes` es dirigido a `/sin-permiso`.

**Si preguntan por la seguridad:** «Es una sesión simulada en el frontend, como se trabajó en clase. No es una seguridad suficiente para producción: el servidor tendría que validar login, permisos y las operaciones HTTP». No decir que el localStorage cifra contraseñas ni que el Guard protege MockAPI.

## 14. ¿Qué es HttpClient y dónde se configura?

`provideHttpClient()` está en `src/app/app.config.ts`. Los servicios CRUD llaman a `.get()`, `.post()`, `.put()` y `.delete()`; la respuesta llega como `Observable`. Las vistas controlan carga y errores; usando la pestaña Network del navegador podés mostrar cada solicitud.

## 15. ¿Cómo se prueba y cómo se entrega?

Los tests `.spec.ts` validan el login, roles, rutas, URL de MockAPI, solicitudes HTTP y cálculo de horarios. Se ejecutan con `npm test`. Para publicar: `npm run build`, subir código a GitHub y desplegar en un hosting de Angular (por ejemplo, Vercel) que permita recargar rutas internas. La consigna pide demostrarlo en una **URL pública**.

## Ejemplos que puede pedir el profesor en vivo

- «Agregá un campo obligatorio»: modificar `form` y HTML en `cliente-form.component.ts` / `.html`; agregar la propiedad a `Cliente` y al recurso MockAPI.
- «Impedí una ruta al barbero»: colocar `canActivate:[roleGuard], data:{roles:['admin']}` en la ruta correspondiente.
- «Mostrame dónde se usa Angular Material»: abrir `producto-form.component.ts` y mostrar sus imports y `mat-form-field` del HTML.
- «Mostrame GET y POST»: entrar a `productos.service.ts` y mostrar Network en F12.
- «Probame lazy loading»: abrir Network, filtro JS, ir a `/clientes` por primera vez y buscar el archivo de carga diferida.
- «Recargá y no pierdas la sesión»: iniciar sesión, pulsar F5 y mostrar `Application > Local Storage > tuty_sesion`.
- «Probá que no se superpongan turnos»: crear uno de 60 minutos 10:00, intentar seleccionar 10:30 ese mismo día, y explicar `horarioDisponible`.

**Consejo:** practicar un ciclo completo de alta, edición y eliminación en MockAPI real, y explicar el camino «formulario → componente → servicio → HTTP → API → Observable → vista».
