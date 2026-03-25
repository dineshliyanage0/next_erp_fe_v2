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
import { COMPANY } from "@/consts/methods.consts";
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
import FormInput from "@/components/common/form-components/FormInput";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { COMPANY_TAGS } from "@/consts/tag.consts";

export const PaymentUploadDialog = ({ disclosure }: { disclosure: UseDisclosureProps, docId?: string }) => {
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
            otherData: {
                amount: values?.amount,
                description: values?.description,
                date: values?.date
            }
        }, COMPANY.UPLOAD_PAYMENT_PROOF);

        keyInvalidator([COMPANY_TAGS.SYSTEM_PAYMENT_LIST])
    }

    const formik = useFormik({
        initialValues: {
        },
        validationSchema: Yup.object({
        }),
        onSubmit: (values: any) => {
            if (isEmpty(files)) {
                setFileError(true)
                return;
            } else {
                showConfirmationDialog({
                    title: "Confirmation Required!",
                    description: "Are you sure you want to upload the payment proof?",
                    onConfirm: () => {
                        setFileError(false)
                        toast.promise(uploadFile(values), {
                            loading: "Importing...",
                            error: (error: Error) => {
                                return error?.message || "An error occurred while importing data";
                            },
                            success() {
                                disclosure.onClose();
                                formik.resetForm();
                                return "Payment proof uploaded successfully!";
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
                    <DialogTitle>Upload Payment Proof</DialogTitle>
                    <DialogDescription>
                        Please upload your payment proof to the system.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 gap-4 py-4">
                    <div>

                        <div className="grid grid-cols-2 gap-3 mb-3">
                            <FormInput
                                label="Amount"
                                name="amount"
                                formik={formik}
                                type="number"
                            />

                            <FormInput
                                label="Date"
                                name="date"
                                formik={formik}
                                type="date"
                            />

                        </div>
                        <div className="mb-3">
                            <FormTextArea
                                label="Description"
                                name="description"
                                formik={formik}
                            />
                        </div>

                        <Dropzone
                            disabled={loading}
                            onChange={fileChangeHandler}
                            value={files}
                            className={clsx("border !border-gray-300 !text-sm", fileError && "!border-2 !border-red-600")}
                            accept=".doc,.docx,.pdf,.png,.jpg,.jpeg,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,image/png,image/jpeg"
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
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};