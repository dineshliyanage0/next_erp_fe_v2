import { Panel } from "@/components/common/panel/Panel"
import useDisclosure from "@/components/hooks/useDisclosure"
import { useSwrKey } from "@/components/hooks/useSwrKey"
import { TAGS } from "@/consts/methods.consts"
import { useFrappeGetCall } from "frappe-react-hooks"
import { get, isEmpty } from "lodash"
import AddTagDialog from "./AddTagDialog"
import TagCard from "./TagCard"
import { TAGS_TAGS } from "@/consts/tag.consts"
import clsx from "clsx"

const Tag = ({ docType, id, disabled }: any) => {
    const swrKey = useSwrKey(TAGS_TAGS.VIEW, id)
    const disclosure = useDisclosure()

    const { data: tags } = useFrappeGetCall(
        TAGS.GET_TAGS_LIST_VIEW,
        { id: id, doc_type: docType },
        swrKey,
        { keepPreviousData: true }
    );

    return (
        <>
            <AddTagDialog disclosure={disclosure} docType={docType} name={id} />

            <Panel title="Tags">
                <div className="w-full flex flex-wrap gap-3">
                    {get(tags, 'message', []).map((line: any, index: any) => (
                        <TagCard disabled={disabled} key={index} tag={line} docType={docType} name={id} />
                    ))}

                    <div onClick={disclosure.onOpen} className={clsx("border cursor-pointer bg-blue-100 rounded-md flex items-center text-xs justify-center px-2 py-1 relative", disabled && "opacity-50 pointer-events-none")}>
                        <span className="text-[18px] mr-1 font-normal">+</span> New Tag
                    </div>
                </div>
            </Panel>
        </>
    )
}

export default Tag