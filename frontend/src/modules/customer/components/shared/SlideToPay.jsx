import React, { useState, useEffect, useRef } from 'react';
import { motion, animate, useMotionValue, useTransform } from 'framer-motion';
import { ChevronRight, Check, ChevronsRight } from 'lucide-react';

const SlideToPay = ({
    onSuccess,
    amount,
    isLoading = false,
    disabled = false,
    text = "Slide to Pay"
}) => {
    const [isCompleted, setIsCompleted] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const x = useMotionValue(0);
    const containerRef = useRef(null);
    const dragStartXRef = useRef(0);
    const isDraggingRef = useRef(false);
    const [containerWidth, setContainerWidth] = useState(0);
    const sliderWidth = 56; // Width of the sliding circle

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const updateWidth = () => {
            if (el.offsetWidth > 0) setContainerWidth(el.offsetWidth);
        };
        updateWidth();
        const ro = new ResizeObserver(updateWidth);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const getMaxDrag = () => {
        const width = containerRef.current?.offsetWidth || containerWidth;
        return Math.max(1, width - sliderWidth - 8);
    };

    const maxDrag = Math.max(1, containerWidth - sliderWidth - 8);

    const textOpacity = useTransform(x, [0, maxDrag * 0.5], [1, 0]);
    const shimmerOpacity = useTransform(x, [0, maxDrag * 0.3], [1, 0]);
    const rotate = useTransform(x, [0, maxDrag], [0, 360]);
    const arrowsOpacity = useTransform(x, [0, maxDrag * 0.8], [1, 0]);
    const checkOpacity = useTransform(x, [maxDrag * 0.5, maxDrag], [0, 1]);
    const fillWidth = useTransform(x, [0, maxDrag], [0, Math.max(1, containerWidth)]);

    const canDrag = !isCompleted && !isLoading && !disabled;

    const finishSlide = async () => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        setIsDragging(false);

        const currentMax = getMaxDrag();
        const currentX = x.get();

        if (currentMax > 1 && currentX >= currentMax * 0.75) {
            setIsCompleted(true);
            animate(x, currentMax, { duration: 0.15 });
            if (onSuccess) {
                try {
                    await onSuccess();
                } finally {
                    setIsCompleted(false);
                    animate(x, 0, { type: "spring", stiffness: 320, damping: 28 });
                }
            } else {
                setIsCompleted(false);
                animate(x, 0, { type: "spring", stiffness: 320, damping: 28 });
            }
        } else {
            animate(x, 0, { type: "spring", stiffness: 320, damping: 28 });
        }
    };

    const handlePointerDown = (e) => {
        if (!canDrag) return;
        e.preventDefault();
        if (containerRef.current?.offsetWidth) {
            setContainerWidth(containerRef.current.offsetWidth);
        }
        isDraggingRef.current = true;
        setIsDragging(true);
        dragStartXRef.current = e.clientX - x.get();
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
            // ignore if pointer capture is unsupported
        }
    };

    const handlePointerMove = (e) => {
        if (!isDraggingRef.current || !canDrag) return;
        const currentMax = getMaxDrag();
        const nextX = Math.max(0, Math.min(currentMax, e.clientX - dragStartXRef.current));
        x.set(nextX);
    };

    const handlePointerUp = (e) => {
        if (!isDraggingRef.current) return;
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }
        finishSlide();
    };

    return (
        <div
            className="relative h-16 w-full rounded-full overflow-hidden select-none touch-none bg-linear-to-r from-[#FF8200] via-[#FF8200] to-[#FF8200] shadow-[0_18px_45px_rgba(255,130,0,0.35)] border border-white/10"
            ref={containerRef}
        >
            {/* Progress Fill */}
            <motion.div
                className="absolute inset-y-0 left-0 bg-white/15 pointer-events-none"
                style={{ width: fillWidth }}
            />

            {/* Shimmer Effect Background (continuous sweep) */}
            <motion.div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{ opacity: shimmerOpacity }}
            >
                <motion.div
                    className="absolute inset-y-0 -inset-x-1 bg-linear-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                />
            </motion.div>

            {/* Text Label */}
            <motion.div
                className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none"
                style={{ opacity: textOpacity }}
            >
                <span className="text-white font-black text-sm md:text-[13px] tracking-[0.25em] uppercase flex items-center gap-2">
                    {text} <span className="text-white/40">|</span> <span className="text-brand-50 font-extrabold">₹{amount}</span>
                </span>

                <div className="absolute right-4 animate-pulse text-white/70">
                    <ChevronsRight size={20} />
                </div>
            </motion.div>

            {/* Success State Text */}
            {isCompleted && (
                <motion.div
                    className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none"
                >
                    <span className="text-white font-black text-lg tracking-wide uppercase flex items-center gap-2">
                        Processing <span className="animate-pulse">...</span>
                    </span>
                </motion.div>
            )}

            {/* Draggable Circle (Native Pointer Events) */}
            <motion.div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`absolute left-1 top-1 bottom-1 w-14 h-14 bg-white rounded-full flex items-center justify-center z-20 shadow-[0_6px_18px_rgba(255,130,0,0.35)] border border-orange-100 touch-none ${
                    canDrag ? (isDragging ? "cursor-grabbing scale-95" : "cursor-grab") : "cursor-not-allowed"
                } transition-transform duration-100`}
                style={{ x, touchAction: "none" }}
            >
                {isLoading || isCompleted ? (
                    <motion.div
                        className="h-6 w-6 border-2 border-[#FF8200] border-t-transparent rounded-full animate-spin"
                    />
                ) : (
                    <motion.div
                        className="relative w-full h-full flex items-center justify-center pointer-events-none"
                        style={{ rotate }}
                    >
                        <motion.div className="text-[#FF8200]" style={{ opacity: arrowsOpacity }}>
                            <ChevronRight size={28} strokeWidth={3} />
                        </motion.div>
                        <motion.div
                            className="absolute inset-0 flex items-center justify-center text-[#FF8200]"
                            style={{ opacity: checkOpacity }}
                        >
                            <Check size={24} strokeWidth={3} />
                        </motion.div>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default SlideToPay;
