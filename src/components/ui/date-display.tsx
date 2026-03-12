import { Calendar } from 'lucide-react';
import { useEffect, useState } from 'react';

interface DateDisplayProps {
  variant?: 'full' | 'short' | 'time';
  showIcon?: boolean;
  className?: string;
}

export function DateDisplay({ 
  variant = 'full', 
  showIcon = true,
  className = '' 
}: DateDisplayProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    // Update the date every minute
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };

    switch (variant) {
      case 'full':
        return currentDate.toLocaleDateString('en-US', options);
      case 'short':
        return currentDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      case 'time':
        return currentDate.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        });
      default:
        return currentDate.toLocaleDateString('en-US', options);
    }
  };

  return (
    <div className={`flex items-center gap-2 text-foreground ${className}`}>
      {showIcon && <Calendar className="size-4 text-muted-foreground" />}
      <span className="text-sm">{formatDate()}</span>
    </div>
  );
}
