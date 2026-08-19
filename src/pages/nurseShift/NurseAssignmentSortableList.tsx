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
import type { NurseShiftPerson } from '@/types/nurseShift';

type NurseAssignmentSortableListProps = {
  assignments: NurseShiftPerson[];
  onChange: (assignments: NurseShiftPerson[]) => void;
};

function SortableAssignmentItem({
  assignment,
  onRemove,
}: {
  assignment: NurseShiftPerson;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: assignment.name,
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
        aria-label={`Reordenar ${assignment.name}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>
      <span className="flex-1 text-sm">
        {assignment.name} — {assignment.shiftTime}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label={`Remover ${assignment.name}`}
        onClick={onRemove}
      >
        <X className="size-4" aria-hidden="true" />
      </Button>
    </li>
  );
}

export function NurseAssignmentSortableList({
  assignments,
  onChange,
}: NurseAssignmentSortableListProps) {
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

    const oldIndex = assignments.findIndex((item) => item.name === active.id);
    const newIndex = assignments.findIndex((item) => item.name === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    onChange(arrayMove(assignments, oldIndex, newIndex));
  }

  if (assignments.length === 0) {
    return <p className="text-muted-foreground text-sm">Adicione pelo menos um enfermeiro.</p>;
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={assignments.map((item) => item.name)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="space-y-2">
          {assignments.map((assignment) => (
            <SortableAssignmentItem
              key={assignment.name}
              assignment={assignment}
              onRemove={() => onChange(assignments.filter((item) => item.name !== assignment.name))}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
