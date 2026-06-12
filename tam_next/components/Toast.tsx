import React, { useMemo } from "react";
import "react-toastify/dist/ReactToastify.css";
import {
  ToastClose,
  ToastError,
  ToastSucess,
  ToastWarning,
  TorusInformation,
} from "../app/[tenant]/constants/SVGApplications";
import "@/app/[tenant]/globals.css";
import { Bounce, Id, toast, ToastOptions, TypeOptions } from "react-toastify";
import {
  capitalize,
  CatchErrorResponse,
} from "../lib/utils/utility";

const TorusToast = ({
  closeToast,
  toastProps,
}: {
  closeToast: () => void;
  toastProps: any;
}) => {
  const length = useMemo(() => {
    if (typeof toastProps?.text !== "object") {
      const count = toastProps?.text
        ?.trim()
        .split(/\s+/)
        .filter(Boolean).length;
      if (count > 0) return count;
    }
    return 0;
  }, [toastProps]);

  const getToastText = (obj: any): string | null => {
    if (!obj || typeof obj !== "object") return null;

    // If the current level itself has errorDetail or message as a string
    if (typeof obj.errorDetail === "string") return obj.errorDetail;
    if (typeof obj.message === "string") return obj.message;

    // Check one level deeper
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (val && typeof val === "object") {
        const found = getToastText(val); // recursive call
        if (found) return found;
      }
    }

    return ""; // nothing found
  };

  return (
    <div
      style={{
        width:
          length <= 30
            ? "18vw"
            : length > 30 && length <= 50
              ? "25vw "
              : length > 50 && length <= 80
                ? "15vw"
                : length > 80 && length <= 130
                  ? "20vw"
                  : length > 130 && length <= 180
                    ? "25vw"
                    : length > 180 && length <= 210
                      ? "35vw"
                      : "40vw",

        height: "auto",
        padding: "0.35vw ",
      }}
      className=" flex h-full w-full flex-col gap-[0.25vw]"
    >
      <div className=" flex h-[50%] w-full justify-between">
        <div className=" flex w-[50%] items-center justify-start gap-[0.5vw]">
          <div className=" flex w-[20%]  items-center justify-start">
            {toastProps.type === "success" ? (
              <ToastSucess className={"h-[1.25vw] w-[1.25vw]  "} />
            ) : toastProps.type === "warning" ? (
              <ToastWarning className={"h-[1.25vw] w-[1.25vw]  "} />
            ) : toastProps.type === "error" ? (
              <ToastError className={"h-[1.25vw] w-[1.25vw]  "} />
            ) : toastProps.type === "info" ? (
              <TorusInformation className={"h-[1.25vw] w-[1.25vw]  "} />
            ) : toastProps.type === "progress" ? (
              <Spinner />
            ) : (
              toastProps.type === "pending" && <Spinner />
            )}
          </div>
          <div className="flex w-[90%] items-center justify-start">
            <div
              className={`font-roboto whitespace-nowrap text-[0.82vw] font-medium ${toastProps.type === "pending" ? "text-black" : "text-white"} `}
            >
              {toastProps.title}
            </div>
          </div>
        </div>
        <div className="flex w-[5%] items-center justify-end">
          <button onClick={closeToast}>
            <ToastClose className={"h-[1vw] w-[1vw]  "} />
          </button>
        </div>
      </div>
      <div className="flex h-[50%] w-full items-center justify-center ">
        <div
          className={`  ${toastProps.type === "pending" ? "text-black" : "text-white"}  font-roboto w-full text-wrap text-[0.72vw] leading-[2vh]`}
        >
          {typeof toastProps?.text !== "object" ? toastProps.text : getToastText(toastProps.text)}
        </div>
      </div>
    </div>
  );
};

export default TorusToast;

const Spinner = () => (
  <div
    className={`mx-auto h-4 w-4 animate-spin rounded-full 
      border-4 border-white border-t-gray-300`}
  />
);

export const Toast = (
  type: "error" | "warning" | "success",
  toastMessage: string,
  error?: unknown,
  title?: string,
  errorDetails?: { errGrp?: string; errType?: string; errCode?: string },
  autoClose?: number,
  toastId?: Id
) => {
  let message = "";
  if (type == "error") {
    const responseError = error as { response: CatchErrorResponse };
    message = responseError?.response?.data?.message
      ? responseError.response.data.message
      : toastMessage;
    const status = responseError?.response?.status ?? "";

    if (message == "An unexpected error occurred") {
      message = toastMessage;
    }

    message = message && typeof message == "string"
      ? message
      : toastMessage
        ? toastMessage
        : "Unhandled or Misconfiguration Error";
  } else {
    message = toastMessage;
  }
  toast(<TorusToast closeToast={() => toast.dismiss()} toastProps={{}} />, {
    type: type,
    position: "bottom-right",
    autoClose: autoClose ? autoClose : 2000,
    title: title ? title : capitalize(type),
    text: `${message}`,
    hideProgressBar: true,
    closeButton: false,
    toastId: toastId ? toastId : undefined,
  } as ToastOptions);
};

export const updateToast = (
  toastId: Id,
  type: TypeOptions,
  toastMessage: string,
  error?: unknown,
  errorDetails?: { errGrp?: string; errType?: string; errCode?: string },
  additionalProps?: Partial<ToastOptions>
) => {
  let message = "";
  if (type == "error") {
    const responseError = error as { response: CatchErrorResponse };
    message = responseError?.response?.data?.message
      ? responseError.response.data.message
      : toastMessage;
    const status = responseError?.response?.status ?? "";

    if (message == "An unexpected error occurred") {
      message = toastMessage;
    }

    message = message
      ? message
      : toastMessage
        ? toastMessage
        : "Unhandled or Misconfiguration Error";
  } else {
    message = toastMessage;
  }

  if (toastId) {
    toast.update(toastId, {
      type,
      title: type == "default" ? "" : capitalize(type),
      text: message,
      position: additionalProps?.position ?? "bottom-right",
      autoClose: additionalProps?.autoClose ?? 2000,
      hideProgressBar: additionalProps?.hideProgressBar ?? true,
      closeButton: additionalProps?.closeButton ?? false,
      delay: additionalProps?.delay ?? 500,
      transition: Bounce,
    } as ToastOptions);
  }
};

export const pendingToast = (message: string) => {
  return toast(
    <TorusToast closeToast={() => toast.dismiss()} toastProps={{}} />,
    {
      type: "pending",
      position: "bottom-right",
      autoClose: false, // Pending toast should not auto-close
      hideProgressBar: true,
      closeButton: false,
      title: "Please wait",
      text: message,
      transition: Bounce,
    } as any
  );
};
