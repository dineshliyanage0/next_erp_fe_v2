import clsx from "clsx";

const Logo = ({ labelClassName }: { labelClassName?: string }) => {
    return (
        // <div className="h-[56px] flex items-center justify-start pl-[8px] space-x-1">
        //     <img src="/logo.png" className="w-7" />
        //     <h1 className="text-2xl font-bold text-slate-700" onClick={() => navigate("/app")}>Petro</h1>
        // </div>

        <div className="flex items-center gap-2 cursor-pointer">
            <img src="/logo.png" alt="DLAD Logo" className="w-7" />
            <p className={clsx('text-xl font-bold', labelClassName ? labelClassName : 'text-primary')}>Next ERP</p>
        </div>
    );
};

export default Logo;