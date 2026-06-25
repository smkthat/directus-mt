# Краткое руководство: Разработка с учетом мультитенантности

Это руководство предназначено для разработчиков, вносящих изменения в ядро Directus, и описывает ключевые аспекты работы
с новой архитектурой мультитенантности.

## 1. Контекст клиента (тенанта)

Изоляция данных обеспечивается на уровне API через контекст клиента (`tenant_id`), который передается при каждом
аутентифицированном запросе.

- **Источник**: `tenant_id` извлекается из пользовательского поля (custom claim) в JWT-токене доступа пользователя.
- **Доступ в коде**: Специальное промежуточное ПО (middleware) `api/src/middleware/tenant.ts` внедряет `tenant_id` в
  объект `schema` и `accountability`. Вы можете получить к нему доступ в сервисах и хуках через `accountability.tenant`.
- **Исключение**: У SaaS-администраторов `accountability.tenant` будет `null`, что позволяет им обходить автоматическую
  фильтрацию.

```typescript
// Пример доступа к tenant_id в сервисе
class MyService {
	constructor(options) {
		this.schema = options.schema;
		this.accountability = options.accountability;
	}

	async doSomething() {
		if (this.accountability.tenant) {
			// Логика для обычного клиента
			console.log(`Текущий клиент: ${this.accountability.tenant}`);
		} else if (this.accountability.admin === true) {
			// Логика для SaaS-администратора
			console.log('Выполняется как SaaS-администратор');
		}
	}
}
```

## 2. Автоматическая фильтрация данных

Вам не нужно вручную добавлять `WHERE tenant_id = ?` в каждый запрос к базе данных.

- **Механизм**: Основные сервисы, такие как `ItemsService` и `FilesService`, были модифицированы. Они автоматически
  добавляют фильтр по `tenant_id` ко всем операциям CRUD (create, read, update, delete) на основе
  `accountability.tenant`.
- **Создание данных**: При создании новой записи (`createOne` или `createMany`) `tenant_id` из `accountability`
  автоматически добавляется к создаваемому объекту.

## 3. Написание тестов

При написании тестов для функций, зависящих от клиента, необходимо имитировать контекст разных клиентов.

- **Имитация Accountability**: Создайте фиктивные объекты `accountability` для разных клиентов и SaaS-администратора.

```typescript
// vitest-пример

import { mockAccountability } from 'test/utils';

// Имитация для обычного пользователя клиента 'tenant-1'
const accountabilityTenant1 = mockAccountability({
	tenant: 'tenant-1-uuid',
	role: 'some-role-uuid',
	admin: false,
});

// Имитация для SaaS-администратора
const accountabilitySaaSAdmin = mockAccountability({
	tenant: null,
	admin: true,
});

test('Должен возвращать элементы только для клиента 1', async () => {
	const itemsService = new ItemsService({ schema, accountability: accountabilityTenant1 });
	const items = await itemsService.readByQuery({});

	// Убедитесь, что все возвращенные элементы имеют tenant_id = 'tenant-1-uuid'
	expect(items.every((item) => item.tenant_id === 'tenant-1-uuid')).toBe(true);
});

test('SaaS-администратор должен видеть элементы всех клиентов', async () => {
	const itemsService = new ItemsService({ schema, accountability: accountabilitySaaSAdmin });
	const items = await itemsService.readByQuery({});

	// Убедитесь, что в результате есть элементы от разных клиентов
	const tenantIds = new Set(items.map((item) => item.tenant_id));
	expect(tenantIds.size).toBeGreaterThan(1);
});
```
