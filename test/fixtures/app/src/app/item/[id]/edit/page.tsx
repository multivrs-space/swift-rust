export default function EditPage({ params }: { params: { id: string } }) {
  return <p data-edit={params.id}>edit</p>;
}
