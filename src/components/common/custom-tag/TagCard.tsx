import { useSwrKey } from "@/components/hooks/useSwrKey";
import { TAGS } from "@/consts/methods.consts";
import { TAGS_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import clsx from "clsx";
import { useFrappePostCall } from "frappe-react-hooks";
import { X } from "lucide-react";
import { toast } from "sonner";

const TagCard = ({ tag, docType, name, disabled }: any) => {
    const swrKey: any = useSwrKey(TAGS_TAGS.VIEW, name);
    const tagListSwrKey = useSwrKey(TAGS_TAGS.LIST_DD, name);

    const { call } = useFrappePostCall(TAGS.REMOVE_TAGS, {
        invalidateKeys: [
            swrKey,
            tagListSwrKey,
        ]
    });

    const RemoveTag = async (tagValue: string) => {
        try {
            await call({ id: name, tag: tagValue, doc_type: docType })
        } catch (error) {
            toast.error(frappeErrorHandler(error))
        }
    };

    return (
        <div className={clsx("border rounded-md flex items-center justify-center px-2 py-1 bg-gray-100 relative", disabled && "pointer-events-none")}>
            <div className='flex items-center justify-center gap-1 '>
                <p className='text-xs'>{tag?.tag}</p>
                {disabled ? null : (
                    <X onClick={() => RemoveTag(tag?.tag)} size={15} className='cursor-pointer hover:text-red-600 transition-all' />
                )}
            </div>
        </div>
    );
};

export default TagCard