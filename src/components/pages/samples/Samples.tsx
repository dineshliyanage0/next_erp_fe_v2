import AlertDialogModal from "@/components/common/alert-dialog/AlertDialogModal.tsx";
import Modal from "@/components/common/modal/Modal.tsx";
import {useState} from "react";
import {Panel} from "@/components/common/panel/Panel.tsx";

const Samples = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isOpen1, setIsOpen1] = useState(false);
    const [isOpen2, setIsOpen2] = useState(false);
    const [isOpen3, setIsOpen3] = useState(false);
    const [isOpen4, setIsOpen4] = useState(false);
    const [isOpen5, setIsOpen5] = useState(false);

    return (
        <>
            <Panel title="Alert Dialog Box Example">
                <div className="flex gap-2 mt-4">
                    <AlertDialogModal action={() => window.alert("action trigger")} isOpen={isOpen} setOpen={setIsOpen}
                                      label="Alert Dialog Box" title={"Alert Modal"}/>
                    <AlertDialogModal action={() => window.alert("action trigger")} isOpen={isOpen1}
                                      setOpen={setIsOpen1}
                                      label="Alert Dialog Box with Description" title={"Alert Modal"}
                                      description={"Lorem ipsum dolor sit amet."}/>
                    <AlertDialogModal action={() => window.alert("action trigger")} isOpen={isOpen2}
                                      setOpen={setIsOpen2} primaryButtonColorSchema={"bg-amber-500"}
                                      label="Alert Dialog Box(Change primery btn color)" title={"Alert Modal"}/>
                    <AlertDialogModal action={() => window.alert("action trigger")} isOpen={isOpen3}
                                      setOpen={setIsOpen3} cancelButtonColorSchema={"bg-red-600"}
                                      label="Alert Dialog Box(Change cancel btn color)" title={"Alert Modal"}/>
                </div>
            </Panel>

            <div className="mt-3">
                <Panel title="Modal Dialog Example">
                    <div className="flex gap-2 mt-4">
                        <Modal label={"Modal"} isOpen={isOpen4} onOpen={setIsOpen4} title={"modal title"}
                               description={"Lorem ipsum dolor sit amet."}
                               primaryAction={() => window.alert("action trigger")}>
                            <h1>Test Modal</h1>
                        </Modal>

                        <Modal label={"Modal loading state"} isOpen={isOpen5} onOpen={setIsOpen5} title={"modal title"}
                               description={"Lorem ipsum dolor sit amet."} isLoading
                               primaryAction={() => window.alert("action trigger")}>
                            <h1>Test Modal</h1>
                        </Modal>
                    </div>
                </Panel>
            </div>
        </>
    )
}

export default Samples