import { pgTable, text, boolean, integer } from 'drizzle-orm/pg-core';
import { createSchemaFactory } from 'drizzle-zod';
import { z } from 'zod';

export const todo = pgTable('todo', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  text: text('text').notNull(),
  completed: boolean('completed').default(false).notNull(),
});

const { createInsertSchema, createSelectSchema, createUpdateSchema } =
  createSchemaFactory({ zodInstance: z });

export const TodoInsertSchema = createInsertSchema(todo);
export const TodoSelectSchema = createSelectSchema(todo);
export const TodoUpdateSchema = createUpdateSchema(todo);

export type Todo = z.infer<typeof TodoSelectSchema>;
export type NewTodo = z.infer<typeof TodoInsertSchema>;
export type UpdateTodo = z.infer<typeof TodoUpdateSchema>;
