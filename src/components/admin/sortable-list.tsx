'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SortableListProps<Entry> {
  items: readonly Entry[];
  label: string;
  idOf: (item: Entry, index: number) => string;
  nameOf: (item: Entry, index: number) => string;
  onMove: (from: number, to: number) => void;
  children: (item: Entry, index: number) => ReactNode;
  className?: string;
}

export function moveItem<Entry>(items: readonly Entry[], from: number, to: number): Entry[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}

export function SortableList<Entry>({
  items,
  label,
  idOf,
  nameOf,
  onMove,
  children,
  className,
}: SortableListProps<Entry>) {
  const contextId = useId();
  const [status, setStatus] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = items.map(idOf);
  const nameFor = (id: string | number) => {
    const index = ids.indexOf(String(id));
    const item = items[index];
    return item === undefined ? '' : nameOf(item, index);
  };
  const place = (id: string | number) => `posisi ${ids.indexOf(String(id)) + 1} dari ${ids.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${nameFor(active.id)} diangkat, ${place(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over === null ? undefined : `${nameFor(active.id)} di atas ${place(over.id)}.`,
    onDragEnd: ({ active, over }) =>
      over === null ? undefined : `${nameFor(active.id)} diletakkan di ${place(over.id)}.`,
    onDragCancel: ({ active }) => `Pemindahan ${nameFor(active.id)} dibatalkan.`,
  };

  const step = (index: number, to: number) => {
    const item = items[index];
    if (item === undefined) return;
    onMove(index, to);
    setStatus(`${nameOf(item, index)} dipindah ke posisi ${to + 1} dari ${items.length}.`);
  };

  return (
    <>
      <p role="status" className="sr-only">
        {status}
      </p>
      <DndContext
        id={contextId}
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              'Tekan spasi untuk mengangkat, panah untuk memindah, spasi untuk meletakkan, Escape untuk batal.',
          },
        }}
        onDragEnd={({ active, over }) => {
          if (over === null || active.id === over.id) return;
          onMove(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
        }}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ol aria-label={label} className={cn('grid gap-3', className)}>
            {items.map((item, index) => (
              <Row
                key={ids[index]}
                id={ids[index] ?? ''}
                name={nameOf(item, index)}
                index={index}
                total={items.length}
                onStep={step}
              >
                {children(item, index)}
              </Row>
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </>
  );
}

function Row({
  id,
  name,
  index,
  total,
  onStep,
  children,
}: Readonly<{
  id: string;
  name: string;
  index: number;
  total: number;
  onStep: (from: number, to: number) => void;
  children: ReactNode;
}>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'flex items-start gap-2 rounded-lg border-2 border-line-soft bg-surface p-3',
        isDragging && 'relative z-(--z-raised) border-action',
      )}
    >
      <div className="flex shrink-0 flex-col">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-roledescription="dapat diurutkan"
          aria-label={`Seret ${name}`}
          className="inline-flex size-9 cursor-grab touch-none items-center justify-center rounded-md hover:bg-slot"
        >
          <GripVertical aria-hidden="true" className="size-4" />
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label={`Naikkan ${name}`}
          disabled={index === 0}
          onClick={() => {
            onStep(index, index - 1);
          }}
        >
          <ArrowUp aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label={`Turunkan ${name}`}
          disabled={index === total - 1}
          onClick={() => {
            onStep(index, index + 1);
          }}
        >
          <ArrowDown aria-hidden="true" />
        </Button>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}
