'use client';

import { useMemo } from 'react';
import { format, subDays, startOfWeek, addDays } from 'date-fns';

interface ContributionChartProps {
  contributionMap: Record<string, number>;
}

export default function ContributionChart({ contributionMap }: ContributionChartProps) {
  const weeks = useMemo(() => {
    const today = new Date();
    const startDate = subDays(today, 364); // Show last year
    const start = startOfWeek(startDate, { weekStartsOn: 0 }); // Start on Sunday
    
    const weeksData: Array<Array<{ date: Date; count: number }>> = [];
    let currentWeek: Array<{ date: Date; count: number }> = [];
    let currentDate = start;
    
    while (currentDate <= today) {
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      const count = contributionMap[dateStr] || 0;
      
      currentWeek.push({ date: new Date(currentDate), count });
      
      if (currentWeek.length === 7) {
        weeksData.push(currentWeek);
        currentWeek = [];
      }
      
      currentDate = addDays(currentDate, 1);
    }
    
    if (currentWeek.length > 0) {
      weeksData.push(currentWeek);
    }
    
    return weeksData;
  }, [contributionMap]);

  const getColor = (count: number) => {
    if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
    if (count === 1) return 'bg-green-200 dark:bg-green-900';
    if (count === 2) return 'bg-green-300 dark:bg-green-800';
    if (count <= 4) return 'bg-green-400 dark:bg-green-700';
    return 'bg-green-500 dark:bg-green-600';
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="w-full overflow-x-auto">
      <div className="inline-block min-w-full">
        <div className="flex gap-1">
          <div className="flex flex-col gap-1 text-xs text-gray-500 mt-5">
            <div className="h-3">Sun</div>
            <div className="h-3">Mon</div>
            <div className="h-3">Tue</div>
            <div className="h-3">Wed</div>
            <div className="h-3">Thu</div>
            <div className="h-3">Fri</div>
            <div className="h-3">Sat</div>
          </div>
          
          <div className="flex-1">
            <div className="flex gap-1 mb-1 text-xs text-gray-500">
              {months.map((month, i) => (
                <div key={i} className="w-12">{month}</div>
              ))}
            </div>
            
            <div className="flex gap-1">
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-1">
                  {week.map((day, dayIdx) => (
                    <div
                      key={dayIdx}
                      className={`w-3 h-3 rounded-sm ${getColor(day.count)} transition-colors hover:ring-2 hover:ring-purple-400`}
                      title={`${format(day.date, 'MMM d, yyyy')}: ${day.count} commit${day.count !== 1 ? 's' : ''}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-4 text-xs text-gray-600 dark:text-gray-400">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800" />
            <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900" />
            <div className="w-3 h-3 rounded-sm bg-green-300 dark:bg-green-800" />
            <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-700" />
            <div className="w-3 h-3 rounded-sm bg-green-500 dark:bg-green-600" />
          </div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}


