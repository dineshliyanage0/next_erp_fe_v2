import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { useFormikX } from "@/components/hooks/useFormikX";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { TAGS } from "@/consts/methods.consts";
import { TAGS_TAGS } from "@/consts/tag.consts";
import { frappeErrorHandler } from "@/utils/utils";
import { keyInvalidator, useFrappeGetCall, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect, useState } from "react";
import CreatableSelect from "react-select/creatable";
import { toast } from "sonner";

interface AddTagDialogProps {
    disclosure: UseDisclosureProps;
    docType: string;
    name: any;
}

const AddTagDialog = ({ disclosure, docType, name }: AddTagDialogProps) => {
    const [selectedTags, setSelectedTags] = useState<{ label: string; value: string }[]>([]);

    const swrKey: any = useSwrKey(TAGS_TAGS.VIEW, name);
    const tagListForDDSwrKey = useSwrKey(TAGS_TAGS.LIST_DD, name);

    const { call, loading } = useFrappePostCall(TAGS.ADD_TAGS, {
        invalidateKeys: [
            tagListForDDSwrKey,
            swrKey,
        ]
    })

    const { data: tagList } = useFrappeGetCall(
        TAGS.GET_TAGS_LIST_FOR_DD,
        { doc_type: docType },
        tagListForDDSwrKey
    )

    const { data } = useFrappeGetCall(
        TAGS.GET_TAGS_LIST_VIEW,
        { id: name, doc_type: docType },
        swrKey,
    );

    const tags = get(tagList, 'message', [])
    const documentTags = get(data, 'message', []).map((tag: any) => ({ label: tag?.tag, value: tag?.tag }));

    const formikX = useFormikX({
        initialValues: {
            tags: []
        },
        onSubmit: async (values: any) => {
            const formattedTags = selectedTags.map(tag => tag?.label);

            try {
                await call({ id: name, doc_type: docType, tags: formattedTags })
                disclosure.onClose()

                keyInvalidator([
                    tagListForDDSwrKey,
                    swrKey
                ])

            } catch (error) {
                toast.error(frappeErrorHandler(error))
            }
        }
    })

    const formik = formikX.formik;

    useEffect(() => {
        if (!disclosure.isOpen) {
            setSelectedTags(documentTags);
        }
    }, [disclosure.isOpen, JSON.stringify(documentTags)])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="rounded-lg">
                <DialogHeader>
                    <DialogTitle>Add a tag</DialogTitle>
                    <DialogDescription>
                        Manage your document tags
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 pb-4 px-[1px]">
                    <CreatableSelect
                        isMulti
                        onKeyDown={(e: any) => {
                            if (e?.key == 'Escape') {
                                disclosure.onClose()
                            }

                            if (e?.key == "Enter") {

                            }
                        }}
                        isClearable
                        styles={{
                            control: (base: any, state: any) => ({
                                ...base,
                                boxShadow: state.isFocused ? "none" : base.boxShadow,
                                borderColor: state.isFocused ? "gray" : base.borderColor,
                                "&:hover": { borderColor: "gray" },
                            }),
                            menu: (base: any) => ({
                                ...base,
                                zIndex: 9999,
                            }),
                            option: (base: any, { isFocused }: any) => ({
                                ...base,
                                backgroundColor: isFocused ? "#f3f4f6" : "white",
                                color: "black",
                            }),
                        }}
                        value={selectedTags}
                        name="tags"
                        options={tags}
                        onChange={(selectedOptions: any) => {
                            setSelectedTags(selectedOptions);
                        }}
                        classNames={{
                            container: () => 'w-full border border-gray-100 !rounded-full z-[10000] focus:outline-none',
                        }}
                    />
                </div>

                <DialogFooter className="flex flex-col gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>

                    <Button disabled={loading} onClick={() => {
                        formik.submitForm()
                    }} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Add
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddTagDialog