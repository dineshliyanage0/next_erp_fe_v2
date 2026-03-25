import clsx from "clsx";
import { Link } from "react-router-dom";

interface LinkCardGeneralProps {
    title: string;
    to: string;
    disabled?: boolean;
}

export const LinkCardLine = ({ title, to, disabled = false }: LinkCardGeneralProps) => {
    return (
        <div className='bg-white hover:bg-gray-100 first:border-t border-l border-r border-b first:rounded-t-md last:rounded-b-md cursor-pointer transition-all'>
            <Link className={clsx('text-sm', disabled && 'opacity-50 pointer-events-none')} to={to}>
                <p className="p-2">{title}</p>
            </Link>
        </div>
    )
}

LinkCardLine.displayName = "LinkCardLine";
(LinkCardLine as any).version = "1.0.0";