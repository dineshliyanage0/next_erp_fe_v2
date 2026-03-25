import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { PRINT_TEMPLATE } from "@/consts/methods.consts";
import { Dropzone, FileMosaic } from "@files-ui/react";
import clsx from "clsx";
import { useFormik } from "formik";
import { keyInvalidator, useFrappeFileUpload } from "frappe-react-hooks";
import { isEmpty } from "lodash";
import { LoaderIcon } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import * as Yup from "yup";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { PRINT_TEMPLATE_TAGS } from "@/consts/tag.consts";
import FormDropDown from "@/components/common/form-components/FormDropDown";
import FormInput from "@/components/common/form-components/FormInput";
import { frappeErrorHandlerV2 } from "@/utils/utils";

const MultiPrintTemplateCreateDialog = ({ disclosure }: { disclosure: UseDisclosureProps }) => {
    const [files, setFiles] = React.useState([]);
    const [fileError, setFileError] = useState<boolean>(false)

    const { showConfirmationDialog } = useConfirmationDialog()
    const { upload, loading } = useFrappeFileUpload()

    const fileChangeHandler = (incomingFiles: any) => {
        setFiles(incomingFiles);
    };

    const removeFile = (id: any) => {
        setFiles(files.filter((x: any) => x.id !== id));
    };

    const uploadFile = async (values: any) => {
        const file = files[0]["file"];

        await upload(file, {
            otherData: values
        }, PRINT_TEMPLATE.CREATE_NEW_MULTI_TEMPLATE);

        keyInvalidator([PRINT_TEMPLATE_TAGS.LIST])
    }

    const formik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
            document_type: Yup.string().required("Type is required"),
            label: Yup.string().required("Title is required"),
        }),
        onSubmit: (values: any) => {
            if (isEmpty(files)) {
                setFileError(true)
                return;
            } else {
                showConfirmationDialog({
                    title: "Confirmation Required!",
                    description: "Are you sure you want to create a new print template?",
                    onConfirm: () => {
                        setFileError(false)
                        toast.promise(uploadFile(values), {
                            loading: "Importing...",
                            error: (error: Error) => {
                                return frappeErrorHandlerV2(error)
                            },
                            success() {
                                disclosure.onClose();
                                formik.resetForm();
                                return "Print template has been created!";
                            }
                        });
                    }
                })
            }
        }
    })

    useEffect(() => {
        if (!disclosure.isOpen) {
            formik.resetForm();
            setFiles([]);
            setFileError(false)
        }
    }, [disclosure.isOpen])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="max-w-[480px]">
                <DialogHeader>
                    <DialogTitle>Add New Template</DialogTitle>
                    <DialogDescription>
                        add a new template to the system.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-3">
                    <FormDropDown
                        isRequired
                        label="Type"
                        name="document_type"
                        formik={formik}
                        method={PRINT_TEMPLATE.GET_TYPES}
                        swrConfig={{ revalidateIfStale: true }} />
                    <FormInput label="Title" name="label" formik={formik} isRequired />
                </div>
                <div className="grid grid-cols-1 gap-3">
                    <div>
                        <Dropzone
                            disabled={loading}
                            onChange={fileChangeHandler}
                            value={files}
                            className={clsx("border !border-gray-300 !text-sm", fileError && "!border-2 !border-red-600")}
                            accept=".docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            maxFiles={1}
                            footerConfig={{
                                className: "!text-xs text-gray-400 py-1 !bg-gray-200",
                            }}>
                            {files.map((file: any) => (
                                <FileMosaic key={file.id} {...file} onDelete={removeFile} info />
                            ))}
                        </Dropzone>
                        {fileError && <p className="text-red-700 text-sm mt-1">Attachment is required</p>}
                    </div>
                </div>
                <DialogFooter className="gap-3">
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'secondary'}
                        type="submit">Cancel</Button>
                    <Button disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Import
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    );
};

export default MultiPrintTemplateCreateDialog;