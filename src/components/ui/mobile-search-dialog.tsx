import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './dialog';
import { GlobalSearch } from './global-search';

interface MobileSearchDialogProps {
  role: string;
  onResultClick?: (result: any) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileSearchDialog({ role, onResultClick, open, onOpenChange }: MobileSearchDialogProps) {
  const handleResultClick = (result: any) => {
    onOpenChange(false);
    if (onResultClick) {
      onResultClick(result);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Search</DialogTitle>
          <DialogDescription>
            Search for patients, appointments, records, and more
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <GlobalSearch
            role={role}
            placeholder="Search..."
            onResultClick={handleResultClick}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}