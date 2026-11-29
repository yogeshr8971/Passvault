import { Toaster } from 'react-hot-toast';

export default function Toast() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        className:
          '!bg-white !text-slate-800 dark:!bg-slate-800 dark:!text-slate-100 !shadow-lg !border !border-slate-200 dark:!border-slate-700 !rounded-xl !text-sm',
        success: {
          iconTheme: { primary: '#10b981', secondary: '#ffffff' },
        },
        error: {
          iconTheme: { primary: '#ef4444', secondary: '#ffffff' },
        },
      }}
    />
  );
}
