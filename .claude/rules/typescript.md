---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# TypeScript/JavaScript Rules

> Extends the common rules (coding-style, patterns, security, testing) with TypeScript/JavaScript-specific content.

## Types

- Add parameter and return types to exported functions, shared utilities, and public class methods
- Let TypeScript infer obvious local types
- Extract repeated inline object shapes into named types or interfaces
- Use `interface` for object shapes that may be extended; use `type` for unions, intersections, tuples, and mapped types
- Prefer string literal unions over `enum` unless interoperability requires one
- Avoid `any`. Use `unknown` for external input and narrow it; use generics when the type depends on the caller:

```typescript
// WRONG
function getErrorMessage(error: any) {
  return error.message;
}

// CORRECT
function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unexpected error";
}
```

### React Props

- Define props with a named `interface` or `type`, and type callback props explicitly
- Do not use `React.FC` without a specific reason

### JavaScript Files

- In `.js`/`.jsx` files, use JSDoc where types improve clarity and migrating to TypeScript is impractical
- Keep JSDoc aligned with runtime behavior

## Immutability

Never mutate arguments; return new objects with spread:

```typescript
// WRONG
function updateUser(user: User, name: string): User {
  user.name = name;
  return user;
}

// CORRECT
function updateUser(user: Readonly<User>, name: string): User {
  return { ...user, name };
}
```

## Error Handling

- Use async/await with try-catch
- Type caught errors as `unknown` and narrow them before use
- Log with the project logger, then rethrow a meaningful error

## Input Validation

Use Zod for schema validation and infer types from the schema:

```typescript
const userSchema = z.object({
  email: z.string().email(),
  age: z.number().int().min(0).max(150),
});

type UserInput = z.infer<typeof userSchema>;
```

## Logging

- No `console.log` in production code; use a proper logging library

## API Response Format

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: { total: number; page: number; limit: number };
}
```

## Security

- Never hardcode secrets; read them from environment variables and fail fast if missing:

```typescript
const apiKey = process.env.API_KEY;
if (!apiKey) throw new Error("API_KEY not configured");
```

## Testing

- Use **Playwright** for E2E tests of critical user flows
