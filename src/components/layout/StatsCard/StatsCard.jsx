const StatsCard = ({ title, value, icon: Icon, color = "bg-blue-500" }) => {
  return (
    <div className="bg-white dark:bg-slate-900 dark:border-slate-700 rounded-xl shadow-sm border border-gray-200 p-4 sm:p-5 hover:shadow-md transition-all">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 block truncate">
            {title}
          </span>
          <h3
            className="text-xl sm:text-2xl xl:text-3xl font-bold text-slate-700 dark:text-slate-200 mt-1 truncate"
            title={String(value)}
          >
            {value}
          </h3>
        </div>
        <div
          className={`w-11 h-11 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-white shrink-0 ${color}`}
        >
          <Icon className="text-xl sm:text-2xl" />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
