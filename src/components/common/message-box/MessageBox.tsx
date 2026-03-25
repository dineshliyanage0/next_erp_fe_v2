import clsx from "clsx";
import { Info } from "lucide-react";

interface MessageBoxProps {
    children: JSX.Element[] | JSX.Element,
    type?: 'info' | 'message' | 'warning' | 'success' | 'error',
    className?: string,
    title?: string
}

const MessageBox = ({ children, type = 'info', title, className }: MessageBoxProps) => {
    const colorGenerator = () => {
        if (type == 'message') {
            return 'bg-gray-100 text-gray-800 border-gray-400';
        }

        if (type == 'warning') {
            return 'bg-yellow-100 text-yellow-800 border-yellow-400';
        }

        if (type == 'success') {
            return 'bg-green-100 text-green-800 border-green-400';
        }

        if (type == 'error') {
            return 'bg-red-100 text-red-800 border-red-400';
        }

        return 'bg-blue-100 text-blue-800 border-blue-400';
    }

    return (
        <div className={clsx('flex p-3 border mb-3 text-sm rounded-lg drop-shadow-sm animation-item flex-col', colorGenerator(), className && className)} role="alert">
            <div className="flex items-center gap-2">
                <Info className="w-4" />
                <p className="sr-only">Info</p>
                <span className="font-semibold">{title ? title : 'Message'}</span>
            </div>
            <div>
                <ul className="mt-1.5 pl-1 list-disc list-inside">
                    {children}
                </ul>
            </div>
        </div>
    )
}

MessageBox.displayName = "MessageBox";
(MessageBox as any).version = "1.0.0";

export default MessageBox;