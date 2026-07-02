import { useReducer, useEffect, useState } from 'react'
import { Form, Button, Alert } from 'react-bootstrap'
import {
  fetchCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from '../api/restaurantApi'
import {
  categoryFormReducer,
  formInitialState,
  editReducer,
  editInitialState,
} from '../reducer/categoryReducer'
import { validateCategoryName } from '../utils/validate'
import CategoryList from '../components/CategoryList'
import ModalConfirm from '../components/ModalConfirm'

export default function ManageCategories() {
  const [categories, setCategories] = useState([])
  const [pageError, setPageError] = useState(null)

  const [form, formDispatch] = useReducer(
    categoryFormReducer,
    formInitialState
  )

  const [edit, editDispatch] = useReducer(
    editReducer,
    editInitialState
  )

  const [deletingCategory, setDeletingCategory] = useState(null)

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((e) => setPageError(e.message))
  }, [])

  const handleDeleteConfirm = async () => {
    try {
      await deleteCategory(deletingCategory.id)

      setCategories((prev) =>
        prev.filter((c) => c.id !== deletingCategory.id)
      )

      setDeletingCategory(null)
    } catch (err) {
      setPageError(err.message)
    }
  }

  const handleSaveEdit = async (id) => {
    const error = validateCategoryName(
      edit.editValue,
      categories,
      id
    )

    if (error) {
      editDispatch({
        type: 'SET_ERROR',
        payload: error,
      })
      return
    }

    try {
      const updated = await updateCategory(id, {
        name: edit.editValue.trim(),
      })

      setCategories((prev) =>
        prev.map((c) =>
          c.id === id ? updated : c
        )
      )

      editDispatch({
        type: 'CANCEL',
      })
    } catch (err) {
      setPageError(err.message)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()

    formDispatch({
      type: 'SET_VALIDATED',
      payload: true,
    })

    if (!e.currentTarget.checkValidity()) {
      e.stopPropagation()
      return
    }

    const error = validateCategoryName(
      form.newName,
      categories
    )

    if (error) {
      formDispatch({
        type: 'SET_UNIQUE_ERROR',
        payload: true,
      })
      return
    }

    try {
      const created = await addCategory({
        name: form.newName.trim(),
      })

      setCategories((prev) => [...prev, created])

      formDispatch({
        type: 'RESET',
      })
    } catch (err) {
      setPageError(err.message)
    }
  }

  return (
    <div>
      <h3>Manage Categories</h3>

      {pageError && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setPageError(null)}
        >
          {pageError}
        </Alert>
      )}

      <CategoryList
        categories={categories}
        editState={edit}
        editDispatch={editDispatch}
        onDelete={setDeletingCategory}
        onSaveEdit={handleSaveEdit}
      />

      <h5 className="mt-2">
        Add New Category
      </h5>

      <Form
        noValidate
        validated={form.validated}
        onSubmit={handleAdd}
        style={{ maxWidth: 400 }}
      >
        <Form.Group className="mb-2">
          <Form.Control
            required
            minLength={3}
            type="text"
            placeholder="e.g. Buffet"
            value={form.newName}
            isInvalid={form.uniqueError}
            onChange={(e) =>
              formDispatch({
                type: 'SET_NAME',
                payload: e.target.value,
              })
            }
            onBlur={(e) =>
              formDispatch({
                type: 'BLUR',
                isValid:
                  e.target.checkValidity() &&
                  !form.uniqueError,
              })
            }
          />

          <Form.Control.Feedback type="invalid">
            {form.uniqueError
              ? 'Category name already exists.'
              : 'Name is required and must be at least 3 characters.'}
          </Form.Control.Feedback>
        </Form.Group>

        <Button
          type="submit"
          variant="primary"
        >
          Add
        </Button>
      </Form>

      <ModalConfirm
        show={!!deletingCategory}
        title="Confirm Delete"
        message={
          <>
            Are you sure you want to delete category{' '}
            <strong>
              {deletingCategory?.name}
            </strong>
            ?
          </>
        }
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() =>
          setDeletingCategory(null)
        }
      />
    </div>
  )
}