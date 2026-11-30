import { motion, useReducedMotion } from 'framer-motion'

const hidden = { opacity: 0, y: 28 }
const visible = { opacity: 1, y: 0 }

export default function Reveal({
  children,
  className,
  delay = 0,
  once = true,
  ...props
}) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    )
  }

  return (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={visible}
      viewport={{ once, amount: 0.2, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
      {...props}
    >
      {children}
    </motion.div>
  )
}
