import { forwardRef, ReactNode, useState } from 'react';
import { Button } from 'react-aria-components';
import { TorusAccordianArrow } from '../app/[tenant]/constants/SVGApplications';
import { cn } from '@/lib/utils/utility';

interface TorusButtonProps {
  title?: string;
  value?: string;
  isDisabled?: boolean;
    Children?: React.ReactNode;
  autoFocus?: boolean;
  gap?: string;
  onPress?: (e: any) => void;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | string;
  buttonClassName?: string;
  marginT?: string;
  color?: string;
  outlineColor?: string;
  radius?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | string;
  btncolor?: string;
  fontStyle?: string;
  endContent?: React.ReactNode;
  startContent?: React.ReactNode;
  borderColor?: string;
  id?: string;
  isIconOnly?: boolean;
  isDropDown?: boolean;
  secbuttonClassName?: string;
  textColor?: string;
  height?: string;
  width?: string;
}

interface MyObject {
  [key: string]: string;
}

const TorusButton = forwardRef<HTMLButtonElement, TorusButtonProps>(
  (
    {
      title,
      value,
      isDisabled = false,
      Children,
      autoFocus = false,
      gap,
      onPress,
      size = 'md',
      buttonClassName,
      marginT,
      color,
      outlineColor,
      radius = 'lg',
      btncolor,
      fontStyle,
      endContent,
      startContent,
      borderColor,
      id,
      isIconOnly = false,
      isDropDown = false,
      secbuttonClassName,
      textColor,
    },
    ref,
  ) => {
    const [rotateState, setRotateState] = useState(false);
    const outlineFn = () => {
      if (outlineColor) {
        return ` torus-hover:ring-2 torus-hover:ring-offset-4  ${outlineColor}`;
      }
      return 'outline-none';
    };

    const hoverOutline = outlineFn();

    const sizeClasses: MyObject = {
      sm: 'px-1.5 py-0.5',
      md: 'px-2.5 py-1.5',
      lg: 'p-3.5 py-2.5',
      xl: 'px-4.5 py-3.5',
      full: 'px-5.5 py-4.5',
    };

    const radiusClasses : MyObject = {
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    };
    const commonClass = `font-lg  transition-all hover:opacity-90 torus-pressed:scale-95 disabled:cursor-not-allowed cursor-pointer ${secbuttonClassName ? secbuttonClassName : 'w-[100%]'} ${marginT} 
    outline-none torus-pressed:opacity-70  
    torus-hover:outline-none  ${hoverOutline} ${gap} ${
      (startContent || endContent) && 'flex justify-center items-center'
    } ${radiusClasses[radius] || 'rounded-lg'}`;

    const contentClass = sizeClasses[size] || '';
    return (
      <Button
        id={id}
        style={{
          color: textColor,
          background: btncolor,
          borderColor: borderColor,
        }}
        className={cn(commonClass, buttonClassName || '')}
        value={value}
        isDisabled={isDisabled}
        autoFocus={autoFocus}
        onPress={(e) => {
          if (onPress) onPress(e);
        }}
        onFocus={() => {
          setRotateState(true);
        }}
        onBlur={() => {
          setRotateState(true);
        }}
        ref={ref}
      >
        {isIconOnly ? (
          <div title={title} className={` flex items-center justify-center`}>
            {Children}
          </div>
        ) : startContent ? (
          <div
            title={title}
            className={`${contentClass} flex h-full w-full items-center justify-center`}
          >
            <div className="flex w-[100%] justify-evenly gap-1">
              <div className="flex w-[20%] items-center justify-center">
                {startContent}
              </div>
              <div className={`${fontStyle} flex w-[80%] justify-center `}>
                {Children}
              </div>
            </div>
          </div>
        ) : endContent ? (
          <div
            title={title}
            className={`${contentClass} flex items-center justify-center`}
          >
            <div className="flex w-[100%] justify-evenly gap-1">
              <div className={`${fontStyle} flex w-[80%] justify-start pr-1`}>
                <div>{Children}</div>
              </div>
              <div className="flex w-[20%] items-center justify-center">
                {endContent}
              </div>
            </div>
          </div>
        ) : (
          <>
            {isDropDown ? (
              <div
                title={title}
                className={`${contentClass} flex w-[100%] items-center justify-between gap-[0.5rem]`}
              >
                <div className={`w-[80%] ${fontStyle}`}>{Children}</div>
                <div className="flex w-[20%] items-center justify-center">
                  <span
                    className={`transition duration-300 ease-in-out 
                      
                    ${rotateState ? 'rotate-[-90deg]' : 'rotate-[0deg]'}
                    `}
                  >
                    <TorusAccordianArrow fill={color} />
                  </span>
                </div>
              </div>
            ) : (
              <div title={title} className={` m-0 ${fontStyle}`}>
                {Children}
              </div>
            )}
          </>
        )}
      </Button>
    );
  },
);

export default TorusButton;
