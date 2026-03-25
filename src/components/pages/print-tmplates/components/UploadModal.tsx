import { Button } from "@/components/ui/button.tsx";
import { FolderUp } from "lucide-react";
import _, { get } from "lodash";
import { clsx } from "clsx";
import { FC, JSX, useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { toast } from "sonner";
import axios from "axios";
import { keyInvalidator } from "frappe-react-hooks";
import { PRINT_TEMPLATE } from "@/consts/methods.consts";
import { PRINT_TEMPLATE_TAGS } from "@/consts/tag.consts";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog";
import { useLocalStorage } from "@uidotdev/usehooks";

interface IProps {
    id: string
    setIsOpen: Function
}

const UploadModal: FC<IProps> = ({ id, setIsOpen }) => {
    const [acceptedFiles, setAcceptedFiles] = useState<File[]>([]);
    const [fileRejections, setFileRejections] = useState<FileRejection[]>([]);
    const [multipleFleError, setMultipleFleError] = useState<string | null>(null)
    const { showConfirmationDialog } = useConfirmationDialog();
    const [storeValue] = useLocalStorage('organization_details', '')
    const baseUrl = get(storeValue, 'url', '')

    const onDropHandler = (acceptedFiles: File[]) => {
        setMultipleFleError(null)
        setFileRejections([])
        setAcceptedFiles(acceptedFiles);
    }

    const onRejectedHandler = (fileRejections: FileRejection[]) => {
        setAcceptedFiles([])
        if (fileRejections.length > 1) {
            setMultipleFleError("Can't add multiple file. Please try again")
            return
        }
        setFileRejections(fileRejections);
    }

    const { getRootProps, getInputProps, } = useDropzone({
        accept: {
            'application/msword': [],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': []
        },
        multiple: false,
        maxFiles: 1,
        onDrop: onDropHandler,
        onDropRejected: onRejectedHandler
    });

    const onClearHandler = () => {
        setAcceptedFiles([])
    }

    const upload = () => {
        const form = new FormData();
        form.append('file', acceptedFiles[0]);
        form.append('id', id);

        toast.promise(axios.post(`${baseUrl}/api/method/${PRINT_TEMPLATE.UPLOAD}`, form, {
            responseType: "blob",
            withCredentials: true
        }), {
            loading: "Uploading...",
            error: (_error: Error) => {
                return "An error occurred";
            },
            success(_res: any) {
                keyInvalidator([PRINT_TEMPLATE_TAGS.LIST])
                setIsOpen(false)
                return "Print template has been uploaded!";
            },
            finally() {
                setAcceptedFiles([])
            }
        });
    }

    const renderFileItems: Array<JSX.Element | []> = acceptedFiles.map((file: File) => {
        if (!acceptedFiles.length) return [];

        return (
            <div className="flex justify-between items-center" key={file.name}>
                {file.name}
                <Button variant="outline"
                    onClick={onClearHandler}
                    className="text-red-400 border-red-400 hover:text-red-700 h-6 rounded-md px-3 text-xs">Clear</Button>
            </div>
        )
    });

    const renderRejectionItems: Array<JSX.Element | []> = fileRejections.map(({ file }) => {
        if (!fileRejections.length) return [];

        return (
            <div className="text-red-600 text-sm" key={file.name}>
                {file.name}
            </div>
        )
    }
    );

    const isEmptyRenderFileItems: boolean = _.isEmpty(renderFileItems)
    const isEmptyRenderRejectionItems: boolean = _.isEmpty(renderRejectionItems)
    const borderColor: string = isEmptyRenderFileItems ? 'border-gray-200' : 'border-green-500'

    return (
        <>
            <div className="flex flex-col gap-3 bg-white p-3 rounded-lg drop-shadow-sm border">
                <Button disabled={isEmptyRenderFileItems} onClick={upload} className="self-end flex gap-2" size="sm"
                    variant="outline">
                    <FolderUp className="h-5" />
                    Upload
                </Button>
                <section
                    className={clsx('bg-gray-50 p-4 border-dashed border-2 rounded-xl cursor-pointer', !isEmptyRenderRejectionItems || multipleFleError ?
                        'border-red-500' : borderColor)}>
                    {!isEmptyRenderFileItems ? renderFileItems : null}
                    <div {...getRootProps({ className: 'dropzone' })}>
                        <input {...getInputProps()} />
                        <div> {isEmptyRenderFileItems && isEmptyRenderRejectionItems && !multipleFleError ? "Drag and drop the file you want to upload, or click to select it." :
                            <div>
                                {renderRejectionItems}
                                <div className="text-red-600 text-sm">
                                    {multipleFleError}
                                </div>
                            </div>
                        }
                        </div>
                    </div>
                </section>
                <div className=" pl-2 pt-2 text-sm text-red-600">
                    {!isEmptyRenderRejectionItems && "Invalid file type"}
                </div>
            </div>
        </>
    )
}

export default UploadModal
