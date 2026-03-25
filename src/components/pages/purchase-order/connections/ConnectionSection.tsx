import { Badge } from "@/components/ui/badge";
import { docStatusColorSchema, docStatusMapper } from "@/consts/schema.consts";
import { BADGE_CLASSES } from "@/utils/utils";
import clsx from "clsx";
import { ArrowRightCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const ConnectionSection = ({ data }: any) => {

    return (
        <>
            <div >
                <h2 className="text-sm font-semibold text-gray-700 mb-2">{data?.label}</h2>
                <div className="flex flex-col text-sm text-gray-800">
                    {data?.items?.map((item: any, index: any) => (
                        <div key={index} className={clsx("flex flex-col gap-4",
                            item?.documents?.length > 0 && 'mb-5')}>
                            <div className={clsx("flex items-center gap-3 cursor-pointer")}>
                                <div className="py-1 px-3 rounded-md bg-gray-100 text-sm flex items-center gap-2">
                                    {item?.count !== 0 &&
                                        <span className="font-medium text-sm px-2 py-0.5 rounded-full bg-white">
                                            {item?.count}
                                        </span>}
                                    <span className="text-sm">{item?.doctype}</span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                {
                                    item?.documents &&
                                    item?.documents?.map((document: any, documentIndex: any) => (
                                        <DocumentSection key={documentIndex} data={document} />
                                    ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

const DocumentSection = ({ data }: any) => {
    const navigate = useNavigate()

    return (
        <div onClick={() => navigate(data?.path)} className="flex items-center gap-3 pl-3 cursor-pointer">
            <div className="flex items-center gap-1">
                <ArrowRightCircle className="h-4 min-w-4 text-orange-500" />
                <p className="text-sm">{data?.name}</p>
            </div>
            <Badge className={clsx(BADGE_CLASSES[docStatusColorSchema[data?.docstatus]])}>
                {docStatusMapper[data?.docstatus]}</Badge>
        </div>
    )
}
