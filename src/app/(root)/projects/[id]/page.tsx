'use client'
import { useParams } from 'next/navigation'
import React from 'react'

const ProjectIdPage = () => {
    const params = useParams()
    const {id} = params
    
  return (
    <div>`ProjectIdPage = {id}`</div>
  )
}

export default ProjectIdPage