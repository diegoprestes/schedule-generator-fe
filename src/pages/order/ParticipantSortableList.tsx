import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type ParticipantSortableListProps = {
  participants: string[];
  onChange: (participants: string[]) => void;
};

function SortableParticipantItem({
  id,
  name,
  onRemove,
}: {
  id: string;
  name: string;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-background flex items-center gap-2 rounded-md border px-2 py-1.5',
        isDragging && 'opacity-50',
      )}
    >
      <button
        type="button"
        className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
        aria-label={`Reordenar ${name}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>
      <span className="flex-1 text-sm">{name}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label={`Remover ${name}`}
        onClick={onRemove}
      >
        <X className="size-4" aria-hidden="true" />
      </Button>
    </li>
  );
}

export function ParticipantSortableList({ participants, onChange }: ParticipantSortableListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = participants.indexOf(String(active.id));
    const newIndex = participants.indexOf(String(over.id));

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    onChange(arrayMove(participants, oldIndex, newIndex));
  }

  if (participants.length === 0) {
    return <p className="text-muted-foreground text-sm">Adicione pelo menos um colaborador.</p>;
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={participants} strategy={verticalListSortingStrategy}>
        <ul className="space-y-2">
          {participants.map((name) => (
            <SortableParticipantItem
              key={name}
              id={name}
              name={name}
              onRemove={() => onChange(participants.filter((participant) => participant !== name))}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
