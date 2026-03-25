import Logo from "@/components/common/Logo";
import FuelBgImage from "../../../assets/cover.jpg";
import OrganizationSelectionForm from "./components/OrganizationSelectionForm";

const OrganizationSectionPage = () => {

    return (
        <>
            <div
                className="container relative h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
                <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
                    <div className="absolute inset-0">
                        <img src={'https://illustrations.popsy.co/amber/product-launch.svg'} className="object-cover w-full h-full" alt="" />
                    </div>
                    <div className="relative z-20 flex items-center text-lg font-medium text-black">
                        <Logo />
                    </div>

                    <div className="relative z-20 mt-auto">
                        <blockquote className="space-y-2">
                            <footer className="text-sm drop-shadow-md text-black">Powered by <a className="drop-shadow-sm font-medium" href="https://dlad.io">DLAD Software Solutions</a></footer>
                        </blockquote>
                    </div>
                </div>
                <div className="lg:p-8">
                    <div
                        className="mx-auto flex h-screen md:h-full flex-col justify-center space-y-6 w-72 sm:w-[350px]">
                        <div className="flex flex-col space-y-2 text-center">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Select Organization
                            </h1>
                        </div>
                        <OrganizationSelectionForm />
                    </div>
                </div>
            </div>
        </>
    )
}

export default OrganizationSectionPage